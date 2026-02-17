
import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import mongoose from 'mongoose';
import cors from 'cors';

// In a real local Node.js environment, you would use 'dotenv' to load the .env file:
// import * as dotenv from 'dotenv';
// dotenv.config();

const app = express();

// Use any casting if TypeScript definitions for these middlewares cause version conflicts
app.use(cors() as any);
app.use(express.json() as any);

const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: "*", // In production, replace with your specific frontend URL (e.g., https://your-app.vercel.app)
    methods: ["GET", "POST"]
  }
});

// 1. Define Document Schema
const documentSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  title: { type: String, default: 'Untitled Document' },
  content: { type: Object, default: { ops: [{ insert: '\n' }] } },
  ownerId: { type: String, required: true },
  lastUpdated: { type: Date, default: Date.now },
  collaborators: [{ type: String }]
}, { timestamps: true });

const DocumentModel = mongoose.model('Document', documentSchema);

// 2. MongoDB Connection Logic
// Prioritize the environment variable from your .env file
const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error('FATAL ERROR: MONGODB_URI is not defined in the environment variables.');
  console.error('Please ensure your .env file contains: MONGODB_URI=mongodb+srv://...');
} else {
  mongoose.connect(MONGODB_URI)
    .then(() => console.log('Successfully connected to MongoDB Atlas'))
    .catch((err) => {
      console.error('MongoDB connection error:', err);
      // Fix: Cast process to any to access exit() when the Process type is missing it
      (process as any).exit(1); // Exit if connection fails in production
    });
}

// 3. Real-time Logic with Socket.io
io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);

  socket.on('join-document', async (docId) => {
    socket.join(docId);
    console.log(`User ${socket.id} joined document room: ${docId}`);
    
    // Fetch initial document state from MongoDB
    try {
      const doc = await DocumentModel.findOne({ id: docId });
      if (doc) {
        socket.emit('load-document', doc.content);
      }
    } catch (err) {
      console.error('Error loading document:', err);
    }
  });

  socket.on('send-changes', (delta, docId) => {
    // Broadcast changes to everyone else in the room
    socket.to(docId).emit('receive-changes', delta);
  });

  socket.on('save-document', async (docId, content) => {
    try {
      // Find by custom 'id' field and update content/lastUpdated
      await DocumentModel.findOneAndUpdate(
        { id: docId },
        { content, lastUpdated: new Date() },
        { upsert: true, new: true }
      );
      console.log(`Document ${docId} successfully auto-saved to MongoDB`);
    } catch (err) {
      console.error('Error saving document to MongoDB:', err);
    }
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

// 4. API Routes
app.get('/api/documents/:userId', async (req, res) => {
  try {
    const docs = await DocumentModel.find({ ownerId: req.params.userId }).sort({ lastUpdated: -1 });
    res.json(docs);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch documents from database' });
  }
});

// Start the server
const PORT = process.env.PORT || 3001;
httpServer.listen(PORT, () => {
  console.log(`Real-time Co-Edit server running on port ${PORT}`);
});

export default httpServer;

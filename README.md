
# Co-Edit: Real-Time AI Document Editor

Co-Edit is a production-ready collaborative document editor built on the MERN stack (MongoDB, Express, React, Node.js). It features real-time synchronization via Socket.io and AI-powered document assistance using the Google Gemini API.

## 🚀 Features

- **Real-time Collaboration**: Multi-user editing with instant synchronization.
- **AI Assistant**: Analyze your documents and get improvement suggestions using Gemini 3.
- **Document Management**: Dashboard to create, delete, and manage multiple documents.
- **Auto-Save**: Documents are automatically synced to MongoDB Atlas.
- **Modern UI**: Clean, responsive interface built with Tailwind CSS and Quill.js.

## 🛠️ Tech Stack

- **Frontend**: React, Tailwind CSS, Quill.js, Socket.io-client.
- **Backend**: Node.js, Express, Socket.io, Mongoose.
- **Database**: MongoDB Atlas.
- **AI**: Google Generative AI (Gemini 3).

## 📦 Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/Vishnuvarthan-M/collab_tool.git
   cd collab_tool
   ```

2. **Install dependencies**:
   ```bash
   # Install backend deps
   npm install express socket.io mongoose cors dotenv

   # Install frontend deps (if managed via npm)
   npm install socket.io-client @google/genai
   ```

3. **Environment Setup**:
   Create a `.env` file in the root directory:
   ```env
   MONGODB_URI=your_mongodb_atlas_connection_string
   PORT=3001
   API_KEY=your_google_gemini_api_key
   ```

4. **Run the Server**:
   ```bash
   npx ts-node server/server.ts
   ```

5. **Run the Frontend**:
   Open `index.html` in your browser (if using a local live server) or use your preferred React dev server.

## 📄 License

This project is licensed under the MIT License.

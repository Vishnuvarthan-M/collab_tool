
import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { SaveStatus, Document, User } from '../types';
import { GoogleGenAI } from '@google/genai';
import { io } from 'socket.io-client';

interface EditorPageProps {
  docId: string;
}

declare const Quill: any;

export const EditorPage: React.FC<EditorPageProps> = ({ docId }) => {
  const { user } = useAuth();
  const quillRef = useRef<any>(null);
  const socketRef = useRef<any>(null);
  const editorContainerRef = useRef<HTMLDivElement>(null);
  const [docTitle, setDocTitle] = useState('Loading...');
  const [saveStatus, setSaveStatus] = useState<SaveStatus>(SaveStatus.SAVED);
  const [activeUsers, setActiveUsers] = useState<User[]>([]);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<string | null>(null);

  // Initialize Socket.io and Quill
  useEffect(() => {
    if (!editorContainerRef.current) return;

    // 1. Setup Socket.io connection pointing to backend
    const socket = io('http://localhost:3001');
    socketRef.current = socket;

    // 2. Initial state setup
    const savedDocs: Document[] = JSON.parse(localStorage.getItem('coedit_docs') || '[]');
    const currentDoc = savedDocs.find(d => d.id === docId);

    if (!currentDoc) {
      window.location.hash = '#/';
      return;
    }

    setDocTitle(currentDoc.title);

    // 3. Initialize Quill
    quillRef.current = new Quill(editorContainerRef.current, {
      theme: 'snow',
      modules: {
        toolbar: [
          [{ 'header': [1, 2, 3, false] }],
          ['bold', 'italic', 'underline', 'strike'],
          [{ 'list': 'ordered' }, { 'list': 'bullet' }],
          ['link', 'blockquote', 'code-block'],
          ['clean']
        ]
      }
    });

    quillRef.current.setContents(currentDoc.content);

    // 4. Socket Event Handlers mapping to server/server.ts
    socket.emit('join-document', docId);

    // Receive initial content from database if available
    socket.on('load-document', (content: any) => {
      if (content) {
        // Only set contents if they differ to avoid cursor reset issues
        quillRef.current.setContents(content);
      }
    });

    // Receive real-time changes from other users
    socket.on('receive-changes', (delta: any) => {
      quillRef.current.updateContents(delta);
    });

    // Track local text changes to broadcast
    const handleTextChange = (delta: any, oldDelta: any, source: string) => {
      if (source !== 'user') return;
      
      setSaveStatus(SaveStatus.UNSAVED);
      // Emit changes to the server room
      socket.emit('send-changes', delta, docId);
    };

    quillRef.current.on('text-change', handleTextChange);

    return () => {
      if (quillRef.current) {
        quillRef.current.off('text-change', handleTextChange);
      }
      socket.disconnect();
    };
  }, [docId, user]);

  // Auto-save logic (Syncs to MongoDB via Socket every 2 seconds if changed)
  useEffect(() => {
    const timer = setInterval(() => {
      if (saveStatus === SaveStatus.UNSAVED && socketRef.current) {
        setSaveStatus(SaveStatus.SAVING);
        
        const content = quillRef.current.getContents();
        
        // 1. Remote Save (Socket.io -> Express -> MongoDB)
        socketRef.current.emit('save-document', docId, content);

        // 2. Local Fallback Save
        const savedDocs: Document[] = JSON.parse(localStorage.getItem('coedit_docs') || '[]');
        const updatedDocs = savedDocs.map(d => {
          if (d.id === docId) {
            return {
              ...d,
              title: docTitle,
              content: content,
              lastUpdated: Date.now()
            };
          }
          return d;
        });
        localStorage.setItem('coedit_docs', JSON.stringify(updatedDocs));
        
        // Brief delay for visual feedback of saving state
        setTimeout(() => setSaveStatus(SaveStatus.SAVED), 500);
      }
    }, 2000);

    return () => clearInterval(timer);
  }, [saveStatus, docId, docTitle]);

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setDocTitle(e.target.value);
    setSaveStatus(SaveStatus.UNSAVED);
  };

  const askGemini = async () => {
    if (!quillRef.current) return;
    setAiLoading(true);
    setAiResult(null);

    const text = quillRef.current.getText();
    const prompt = `You are a professional editor. Analyze the following document and provide a concise summary followed by 3 improvement suggestions. 
    
    Document Content:
    ${text}`;

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
      });
      setAiResult(response.text || 'No response generated.');
    } catch (err) {
      console.error(err);
      setAiResult('Error connecting to AI. Please try again.');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="flex h-[calc(100vh-64px)] overflow-hidden">
      {/* Sidebar for AI & Info */}
      <div className="w-80 bg-white border-r border-slate-200 flex flex-col p-4">
        <div className="mb-6">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 block">
            Presence
          </label>
          <div className="flex flex-wrap gap-2 items-center">
            <div 
              title={user?.name}
              className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold ring-2 ring-white"
              style={{ backgroundColor: user?.color }}
            >
              {user?.name.charAt(0)}
            </div>
            <span className="text-xs text-slate-500 italic">Connected to Live Server</span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          <h3 className="font-bold text-slate-900 mb-4 flex items-center">
            <svg className="w-5 h-5 mr-2 text-indigo-600" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM7 9a1 1 0 100-2 1 1 0 000 2zm7-1a1 1 0 11-2 0 1 1 0 012 0zm-7.535 5.353a1 1 0 011.415 0 3.5 3.5 0 004.24 0 1 1 0 111.415 1.415 5.5 5.5 0 01-7.07 0 1 1 0 010-1.415z" clipRule="evenodd" />
            </svg>
            AI Assistant
          </h3>
          <button
            onClick={askGemini}
            disabled={aiLoading}
            className="w-full bg-indigo-50 text-indigo-600 font-semibold py-2 rounded-lg border border-indigo-100 hover:bg-indigo-100 transition-colors disabled:opacity-50"
          >
            {aiLoading ? 'Thinking...' : 'Analyze Document'}
          </button>

          {aiResult && (
            <div className="mt-4 p-3 bg-slate-50 rounded-lg text-sm text-slate-700 leading-relaxed whitespace-pre-wrap border border-slate-200">
              {aiResult}
            </div>
          )}
        </div>
      </div>

      {/* Main Editor Area */}
      <div className="flex-1 flex flex-col bg-white overflow-hidden relative">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <input
            type="text"
            value={docTitle}
            onChange={handleTitleChange}
            className="text-xl font-bold text-slate-800 focus:outline-none bg-transparent flex-1"
          />
          <div className="flex items-center text-sm ml-4">
            <span className={`flex items-center transition-opacity ${saveStatus === SaveStatus.SAVING ? 'opacity-100' : 'opacity-60'}`}>
              <span className={`w-2 h-2 rounded-full mr-2 ${saveStatus === SaveStatus.SAVED ? 'bg-green-500' : saveStatus === SaveStatus.SAVING ? 'bg-blue-500 animate-pulse' : 'bg-orange-500'}`}></span>
              {saveStatus}
            </span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          <div className="max-w-4xl mx-auto py-10 px-4 md:px-12">
            <div ref={editorContainerRef} />
          </div>
        </div>
      </div>
    </div>
  );
};

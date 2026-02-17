
import React, { useState, useEffect } from 'react';
import { Document } from '../types';
import { useAuth } from '../context/AuthContext';

export const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [documents, setDocuments] = useState<Document[]>([]);

  useEffect(() => {
    const savedDocs = JSON.parse(localStorage.getItem('coedit_docs') || '[]');
    setDocuments(savedDocs);
  }, []);

  const createNewDoc = () => {
    const newDoc: Document = {
      id: Math.random().toString(36).substr(2, 9),
      title: 'Untitled Document',
      content: { ops: [{ insert: '\n' }] },
      ownerId: user?.id || '',
      lastUpdated: Date.now(),
      collaborators: []
    };
    
    const updatedDocs = [newDoc, ...documents];
    localStorage.setItem('coedit_docs', JSON.stringify(updatedDocs));
    setDocuments(updatedDocs);
    window.location.hash = `#/doc/${newDoc.id}`;
  };

  const deleteDoc = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updatedDocs = documents.filter(doc => doc.id !== id);
    localStorage.setItem('coedit_docs', JSON.stringify(updatedDocs));
    setDocuments(updatedDocs);
  };

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Your Documents</h1>
          <p className="text-slate-500">Collaborate and create with AI power</p>
        </div>
        <button
          onClick={createNewDoc}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg font-semibold flex items-center transition-colors shadow-lg shadow-indigo-200"
        >
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          New Document
        </button>
      </div>

      {documents.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border-2 border-dashed border-slate-200">
          <div className="bg-slate-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-10 h-10 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h2 className="text-xl font-medium text-slate-900 mb-1">No documents yet</h2>
          <p className="text-slate-500 mb-6">Create your first document to get started</p>
          <button
            onClick={createNewDoc}
            className="text-indigo-600 font-semibold hover:underline"
          >
            Create New Document &rarr;
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {documents.map(doc => (
            <div
              key={doc.id}
              onClick={() => window.location.hash = `#/doc/${doc.id}`}
              className="bg-white p-6 rounded-xl border border-slate-200 hover:border-indigo-300 hover:shadow-xl transition-all cursor-pointer group relative"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="bg-indigo-50 p-3 rounded-lg text-indigo-600">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <button
                  onClick={(e) => deleteDoc(doc.id, e)}
                  className="opacity-0 group-hover:opacity-100 p-2 text-slate-400 hover:text-red-500 transition-opacity"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
              <h3 className="font-bold text-slate-900 mb-2 truncate">{doc.title}</h3>
              <p className="text-slate-400 text-sm">
                Last updated {new Date(doc.lastUpdated).toLocaleDateString()}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

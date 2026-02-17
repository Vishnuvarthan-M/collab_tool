
import React from 'react';
import { useAuth } from '../context/AuthContext';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();

  return (
    <nav className="bg-white border-b border-slate-200 h-16 flex items-center px-6 sticky top-0 z-50">
      <div className="flex items-center cursor-pointer" onClick={() => window.location.hash = '#/'}>
        <div className="bg-indigo-600 p-1.5 rounded-lg mr-3">
          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
        </div>
        <span className="font-bold text-xl tracking-tight text-slate-900">Co-Edit</span>
      </div>

      <div className="flex-1"></div>

      <div className="flex items-center space-x-4">
        <div className="flex items-center bg-slate-100 rounded-full pl-1 pr-4 py-1">
          <div 
            className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold mr-2"
            style={{ backgroundColor: user?.color }}
          >
            {user?.name.charAt(0)}
          </div>
          <span className="text-sm font-medium text-slate-700">{user?.name}</span>
        </div>
        
        <button
          onClick={logout}
          className="text-slate-400 hover:text-slate-600 p-2 transition-colors"
          title="Sign Out"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
        </button>
      </div>
    </nav>
  );
};

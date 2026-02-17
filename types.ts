
export interface User {
  id: string;
  name: string;
  email: string;
  color: string;
}

export interface Document {
  id: string;
  title: string;
  content: any; // Quill Delta format
  ownerId: string;
  lastUpdated: number;
  collaborators: string[];
}

export enum SaveStatus {
  SAVED = 'Saved',
  SAVING = 'Saving...',
  UNSAVED = 'Unsaved changes'
}

export interface SocketMessage {
  type: 'join' | 'leave' | 'change' | 'cursor' | 'sync';
  docId: string;
  senderId: string;
  payload?: any;
}

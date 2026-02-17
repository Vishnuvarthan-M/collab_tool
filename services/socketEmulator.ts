
import { SocketMessage } from '../types';

type MessageHandler = (message: SocketMessage) => void;

class SocketEmulator {
  private channel: BroadcastChannel;
  private handlers: Set<MessageHandler> = new Set();
  private docId: string | null = null;
  private userId: string | null = null;

  constructor() {
    this.channel = new BroadcastChannel('coedit_sync');
    this.channel.onmessage = (event) => {
      const message: SocketMessage = event.data;
      // Only process messages for the current document from other users
      if (message.docId === this.docId && message.senderId !== this.userId) {
        this.handlers.forEach(handler => handler(message));
      }
    };
  }

  connect(docId: string, userId: string) {
    this.docId = docId;
    this.userId = userId;
    this.send({ type: 'join', docId, senderId: userId });
  }

  disconnect() {
    if (this.docId && this.userId) {
      this.send({ type: 'leave', docId: this.docId, senderId: this.userId });
    }
    this.docId = null;
    this.userId = null;
  }

  send(message: SocketMessage) {
    this.channel.postMessage(message);
  }

  onMessage(handler: MessageHandler) {
    this.handlers.add(handler);
    return () => this.handlers.delete(handler);
  }
}

export const socketEmulator = new SocketEmulator();

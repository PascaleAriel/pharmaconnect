import { io, Socket } from 'socket.io-client';

class ChatService {
  private socket: Socket | null = null;

  connect() {
    const token = sessionStorage.getItem('token');
    if (!token) return;

    this.socket = io('http://localhost:3001', {
      auth: { token },
    });

    this.socket.on('connect', () => {
      console.log('Connected to chat server');
    });

    this.socket.on('disconnect', () => {
      console.log('Disconnected from chat server');
    });
  }

  sendMessage(receiverId: number, content: string, pharmacieId?: number, isAI?: boolean) {
    if (this.socket) {
      this.socket.emit('sendMessage', { receiverId, content, pharmacieId, isAI });
    }
  }

  onMessage(callback: (message: any) => void) {
    if (this.socket) {
      this.socket.on('messageReceived', callback);
    }
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
    }
  }
}

export const chatService = new ChatService();

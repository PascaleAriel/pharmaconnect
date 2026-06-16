import { io, Socket } from 'socket.io-client';

class NotificationService {
  private socket: Socket | null = null;

  connect() {
    const token = localStorage.getItem('token');
    if (!token) return;

    // Use the same server URL
    this.socket = io('http://localhost:3001', {
      auth: { token },
    });

    this.socket.on('connect', () => {
      console.log('Connected to notification gateway');
      this.socket?.emit('joinNotifications');
    });

    this.socket.on('disconnect', () => {
      console.log('Disconnected from notification gateway');
    });
  }

  onNotification(callback: (notification: any) => void) {
    if (this.socket) {
      this.socket.on('newNotification', callback);
    }
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }
}

export const notificationService = new NotificationService();

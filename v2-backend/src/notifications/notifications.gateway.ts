import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { UseGuards } from '@nestjs/common';
import { WsJwtGuard } from '../chat/ws-jwt.guard';

@WebSocketGateway({
  cors: { origin: '*' },
})
export class NotificationsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  async handleConnection(client: Socket) {
    // We can't use guards on handleConnection easily without manual verification
    // But we'll use a 'join' message for users to join their own room
  }

  handleDisconnect(client: Socket) {
    console.log(`Client disconnected from notifications: ${client.id}`);
  }

  @UseGuards(WsJwtGuard)
  @SubscribeMessage('joinNotifications')
  handleJoin(@ConnectedSocket() client: any) {
    const userId = client.user.sub || client.user.userId;
    client.join(`user_${userId}`);
    console.log(`User ${userId} joined their notification room`);
    return { status: 'ok' };
  }

  sendNotification(userId: number, notification: any) {
    this.server.to(`user_${userId}`).emit('newNotification', notification);
  }
}

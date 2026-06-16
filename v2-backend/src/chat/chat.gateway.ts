import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { UseGuards } from '@nestjs/common';
import { WsJwtGuard } from './ws-jwt.guard';
import { PrismaService } from '../prisma/prisma.service';

import { ChatbotService } from '../chatbot/chatbot.service';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  constructor(
    private prisma: PrismaService,
    private chatbotService: ChatbotService
  ) {}

  async handleConnection(client: Socket) {
    console.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    console.log(`Client disconnected: ${client.id}`);
  }

  @UseGuards(WsJwtGuard)
  @SubscribeMessage('sendMessage')
  async handleMessage(
    @MessageBody() data: { receiverId: number; content: string; pharmacieId?: number; isAI?: boolean; piece_jointe?: string },
    @ConnectedSocket() client: any,
  ) {
    const senderId = client.user.sub;

    // --- AI BOT LOGIC ---
    if (data.isAI || data.receiverId === 999) {
      const aiBot = await this.prisma.utilisateur.findUnique({ where: { email: 'ai@pharmacare.com' } });
      if (!aiBot) return;

      // 1. Find or create conversation with AI
      let conv = await this.prisma.conversation.findFirst({
        where: { id_client: senderId, id_pharmacien: aiBot.id_utilisateur }
      });

      if (!conv) {
        conv = await this.prisma.conversation.create({
          data: {
            id_client: senderId,
            id_pharmacien: aiBot.id_utilisateur,
            id_pharmacie: 1
          }
        });
      }

      // 2. Create user message
      const userMessage = await this.prisma.messagerie.create({
        data: {
          id_utilisateur: senderId,
          id_conversation: conv.id_conversation,
          contenumessage: data.content,
          statutmessage: 'lu',
          piece_jointe: data.piece_jointe || null,
        },
        include: { utilisateur: { select: { prenom: true, nom: true } } }
      });
      this.server.emit('messageReceived', userMessage);

      // 3. Generate AI response
      const aiResponseText = await this.chatbotService.generateResponse(data.content);
      
      // 4. Create bot message
      const botMessage = await this.prisma.messagerie.create({
        data: {
          id_utilisateur: aiBot.id_utilisateur,
          id_conversation: conv.id_conversation,
          contenumessage: aiResponseText,
          statutmessage: 'lu',
        }
      });

      setTimeout(() => {
        this.server.emit('messageReceived', {
          ...botMessage,
          utilisateur: { prenom: aiBot.prenom, nom: aiBot.nom }
        });
      }, 800);

      return userMessage;
    }
    // --- END AI BOT ---

    // 1. Trouver ou créer la conversation
    let conv = await this.prisma.conversation.findFirst({
      where: {
        OR: [
          { id_client: senderId, id_pharmacien: data.receiverId },
          { id_client: data.receiverId, id_pharmacien: senderId },
        ],
        ...(data.pharmacieId ? { id_pharmacie: data.pharmacieId } : {}),
      },
    });

    if (!conv) {
      conv = await this.prisma.conversation.create({
        data: {
          id_client: senderId,
          id_pharmacien: data.receiverId,
          id_pharmacie: data.pharmacieId || null,
        },
      });
    }

    // 2. Créer le message
    const message = await this.prisma.messagerie.create({
      data: {
        id_utilisateur: senderId,
        id_conversation: conv.id_conversation,
        contenumessage: data.content,
        statutmessage: 'non_lu',
        piece_jointe: data.piece_jointe || null,
      },
      include: {
        utilisateur: {
          select: { prenom: true, nom: true }
        },
      },
    });

    this.server.emit('messageReceived', message);
    return message;
  }
}

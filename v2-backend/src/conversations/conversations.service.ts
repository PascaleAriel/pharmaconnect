import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ConversationsService {
  constructor(private prisma: PrismaService) {}

  async getMessages(userId: number, otherId: number) {
    // Logic for AI Bot (email comparison is better but we use IDs here)
    // If otherId is the AI Bot ID, we fetch messages for that specific virtual conversation
    
    return this.prisma.messagerie.findMany({
      where: {
        OR: [
          {
            utilisateur: { id_utilisateur: userId },
            conversation: {
              OR: [
                { id_client: userId, id_pharmacien: otherId },
                { id_client: otherId, id_pharmacien: userId }
              ]
            }
          },
          {
            utilisateur: { id_utilisateur: otherId },
            conversation: {
              OR: [
                { id_client: userId, id_pharmacien: otherId },
                { id_client: otherId, id_pharmacien: userId }
              ]
            }
          }
        ]
      },
      include: {
        utilisateur: {
          select: { prenom: true, nom: true, id_utilisateur: true }
        }
      },
      orderBy: { datemessage: 'asc' }
    });
  }

  async getAllForUser(userId: number) {
    return this.prisma.conversation.findMany({
      where: {
        OR: [
          { id_client: userId },
          { id_pharmacien: userId }
        ]
      },
      include: {
        client: true,
        pharmacien: true,
        messages: {
          orderBy: { datemessage: 'desc' },
          take: 1
        }
      }
    });
  }
}

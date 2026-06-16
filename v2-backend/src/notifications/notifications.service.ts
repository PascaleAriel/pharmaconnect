import { Injectable, forwardRef, Inject } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsGateway } from './notifications.gateway';

@Injectable()
export class NotificationsService {
  constructor(
    private prisma: PrismaService,
    @Inject(forwardRef(() => NotificationsGateway))
    private gateway: NotificationsGateway
  ) {}

  async findAll(userId: number) {
    return this.prisma.notification.findMany({
      where: { id_utilisateur: userId },
      orderBy: { date_creation: 'desc' },
      take: 50,
    });
  }

  async getUnreadCount(userId: number) {
    const count = await this.prisma.notification.count({
      where: { id_utilisateur: userId, statut: 'non_lue' },
    });
    return { count };
  }

  async markRead(id: number, userId: number) {
    return this.prisma.notification.updateMany({
      where: { id_notification: id, id_utilisateur: userId },
      data: { statut: 'lue' },
    });
  }

  async markAllRead(userId: number) {
    return this.prisma.notification.updateMany({
      where: { id_utilisateur: userId, statut: 'non_lue' },
      data: { statut: 'lue' },
    });
  }

  async create(userId: number, type: string, contenu: string, pharmacieId?: number) {
    const notification = await this.prisma.notification.create({
      data: {
        id_utilisateur: userId,
        type_notification: type as any,
        contenu,
        id_pharmacie: pharmacieId || null,
      },
    });

    // Real-time emission
    this.gateway.sendNotification(userId, notification);

    return notification;
  }
}

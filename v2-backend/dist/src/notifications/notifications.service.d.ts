import { PrismaService } from '../prisma/prisma.service';
import { NotificationsGateway } from './notifications.gateway';
export declare class NotificationsService {
    private prisma;
    private gateway;
    constructor(prisma: PrismaService, gateway: NotificationsGateway);
    findAll(userId: number): Promise<{
        statut: import(".prisma/client").$Enums.notification_statut;
        date_creation: Date;
        id_pharmacie: number | null;
        id_utilisateur: number;
        id_notification: number;
        type_notification: import(".prisma/client").$Enums.notification_type_notification;
        contenu: string;
    }[]>;
    getUnreadCount(userId: number): Promise<{
        count: number;
    }>;
    markRead(id: number, userId: number): Promise<import(".prisma/client").Prisma.BatchPayload>;
    markAllRead(userId: number): Promise<import(".prisma/client").Prisma.BatchPayload>;
    create(userId: number, type: string, contenu: string, pharmacieId?: number): Promise<{
        statut: import(".prisma/client").$Enums.notification_statut;
        date_creation: Date;
        id_pharmacie: number | null;
        id_utilisateur: number;
        id_notification: number;
        type_notification: import(".prisma/client").$Enums.notification_type_notification;
        contenu: string;
    }>;
}

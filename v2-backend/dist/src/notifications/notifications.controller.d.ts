import { NotificationsService } from './notifications.service';
export declare class NotificationsController {
    private notificationsService;
    constructor(notificationsService: NotificationsService);
    findAll(req: any): Promise<{
        statut: import(".prisma/client").$Enums.notification_statut;
        date_creation: Date;
        id_pharmacie: number | null;
        id_utilisateur: number;
        id_notification: number;
        type_notification: import(".prisma/client").$Enums.notification_type_notification;
        contenu: string;
    }[]>;
    getUnreadCount(req: any): Promise<{
        count: number;
    }>;
    markRead(req: any, id: number): Promise<import(".prisma/client").Prisma.BatchPayload>;
    markAllRead(req: any): Promise<import(".prisma/client").Prisma.BatchPayload>;
}

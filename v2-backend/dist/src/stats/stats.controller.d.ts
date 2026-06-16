import { PrismaService } from '../prisma/prisma.service';
export declare class StatsController {
    private prisma;
    constructor(prisma: PrismaService);
    getAdminStats(req: any): Promise<{
        users: number;
        products: number;
        orders: number;
        revenue: number | import("@prisma/client/runtime/library").Decimal;
    }>;
    getPharmaStats(req: any): Promise<{
        lowStock: number;
        pendingOrders: number;
        unreadMessages: number;
        dailySales: number;
    }>;
}

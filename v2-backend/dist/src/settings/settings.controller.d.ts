import { PrismaService } from '../prisma/prisma.service';
export declare class SettingsController {
    private prisma;
    constructor(prisma: PrismaService);
    getAll(): Promise<Record<string, string>>;
}

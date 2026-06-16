import { PrismaService } from '../prisma/prisma.service';
export declare class PharmaciesService {
    private prisma;
    constructor(prisma: PrismaService);
    findAll(): Promise<{
        nom: string;
        adresse: string | null;
        ville: string | null;
        telephone: string | null;
        email: string | null;
        latitude: import("@prisma/client/runtime/library").Decimal | null;
        longitude: import("@prisma/client/runtime/library").Decimal | null;
        statut: import(".prisma/client").$Enums.pharmacie_statut;
        image_path: string | null;
        description: string | null;
        date_creation: Date;
        id_pharmacie: number;
    }[]>;
    findOne(id: number): Promise<{
        nom: string;
        adresse: string | null;
        ville: string | null;
        telephone: string | null;
        email: string | null;
        latitude: import("@prisma/client/runtime/library").Decimal | null;
        longitude: import("@prisma/client/runtime/library").Decimal | null;
        statut: import(".prisma/client").$Enums.pharmacie_statut;
        image_path: string | null;
        description: string | null;
        date_creation: Date;
        id_pharmacie: number;
    }>;
    create(data: any): Promise<{
        nom: string;
        adresse: string | null;
        ville: string | null;
        telephone: string | null;
        email: string | null;
        latitude: import("@prisma/client/runtime/library").Decimal | null;
        longitude: import("@prisma/client/runtime/library").Decimal | null;
        statut: import(".prisma/client").$Enums.pharmacie_statut;
        image_path: string | null;
        description: string | null;
        date_creation: Date;
        id_pharmacie: number;
    }>;
    update(id: number, data: any): Promise<{
        nom: string;
        adresse: string | null;
        ville: string | null;
        telephone: string | null;
        email: string | null;
        latitude: import("@prisma/client/runtime/library").Decimal | null;
        longitude: import("@prisma/client/runtime/library").Decimal | null;
        statut: import(".prisma/client").$Enums.pharmacie_statut;
        image_path: string | null;
        description: string | null;
        date_creation: Date;
        id_pharmacie: number;
    }>;
    remove(id: number): Promise<{
        nom: string;
        adresse: string | null;
        ville: string | null;
        telephone: string | null;
        email: string | null;
        latitude: import("@prisma/client/runtime/library").Decimal | null;
        longitude: import("@prisma/client/runtime/library").Decimal | null;
        statut: import(".prisma/client").$Enums.pharmacie_statut;
        image_path: string | null;
        description: string | null;
        date_creation: Date;
        id_pharmacie: number;
    }>;
}

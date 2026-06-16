import { PrismaService } from '../prisma/prisma.service';
export declare class UsersService {
    private prisma;
    constructor(prisma: PrismaService);
    findAll(currentRole: number, filterRole?: number): Promise<{
        nom: string | null;
        adresse: string | null;
        telephone: string | null;
        email: string | null;
        id_utilisateur: number;
        prenom: string | null;
        idrole: number | null;
        datecreation: Date | null;
        genre: import(".prisma/client").$Enums.utilisateur_genre | null;
        statut_compte: import(".prisma/client").$Enums.utilisateur_statut_compte | null;
        last_active: Date | null;
        role: {
            idrole: number;
            role: string;
        } | null;
    }[]>;
    findOne(id: number): Promise<{
        nom: string | null;
        adresse: string | null;
        telephone: string | null;
        email: string | null;
        id_utilisateur: number;
        prenom: string | null;
        idrole: number | null;
        datecreation: Date | null;
        date_naissance: Date | null;
        genre: import(".prisma/client").$Enums.utilisateur_genre | null;
        statut_compte: import(".prisma/client").$Enums.utilisateur_statut_compte | null;
        photo_profil: string | null;
        last_active: Date | null;
        role: {
            idrole: number;
            role: string;
        } | null;
    }>;
    update(id: number, data: any, currentUserId: number, currentRole: number): Promise<{
        nom: string | null;
        adresse: string | null;
        telephone: string | null;
        email: string | null;
        id_utilisateur: number;
        prenom: string | null;
        idrole: number | null;
        genre: import(".prisma/client").$Enums.utilisateur_genre | null;
        statut_compte: import(".prisma/client").$Enums.utilisateur_statut_compte | null;
        role: {
            idrole: number;
            role: string;
        } | null;
    }>;
    toggleStatus(id: number, status: string): Promise<{
        nom: string | null;
        adresse: string | null;
        telephone: string | null;
        email: string | null;
        id_pharmacie: number | null;
        id_utilisateur: number;
        prenom: string | null;
        motdepasse: string | null;
        idrole: number | null;
        datecreation: Date | null;
        date_naissance: Date | null;
        genre: import(".prisma/client").$Enums.utilisateur_genre | null;
        statut_compte: import(".prisma/client").$Enums.utilisateur_statut_compte | null;
        photo_profil: string | null;
        last_active: Date | null;
    }>;
    remove(id: number): Promise<{
        nom: string | null;
        adresse: string | null;
        telephone: string | null;
        email: string | null;
        id_pharmacie: number | null;
        id_utilisateur: number;
        prenom: string | null;
        motdepasse: string | null;
        idrole: number | null;
        datecreation: Date | null;
        date_naissance: Date | null;
        genre: import(".prisma/client").$Enums.utilisateur_genre | null;
        statut_compte: import(".prisma/client").$Enums.utilisateur_statut_compte | null;
        photo_profil: string | null;
        last_active: Date | null;
    }>;
}

import { UsersService } from './users.service';
export declare class UsersController {
    private usersService;
    constructor(usersService: UsersService);
    findAll(req: any, role?: string): Promise<{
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
    update(id: number, data: any, req: any): Promise<{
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

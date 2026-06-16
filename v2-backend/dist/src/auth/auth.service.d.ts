import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto, RegisterDto } from './dto/auth.dto';
export declare class AuthService {
    private prisma;
    private jwtService;
    constructor(prisma: PrismaService, jwtService: JwtService);
    login(dto: LoginDto): Promise<{
        access_token: string;
        user: {
            id_utilisateur: number;
            nom: string | null;
            prenom: string | null;
            email: string | null;
            idrole: number | null;
            roleName: string | undefined;
            telephone: string | null;
            adresse: string | null;
            genre: import(".prisma/client").$Enums.utilisateur_genre | null;
            date_naissance: Date | null;
            photo_profil: string | null;
            id_pharmacie: number | null;
        };
    }>;
    register(dto: RegisterDto): Promise<{
        message: string;
        user: {
            id_utilisateur: number;
            nom: string | null;
            prenom: string | null;
            email: string | null;
        };
    }>;
    getProfile(userId: number): Promise<{
        role: {
            idrole: number;
            role: string;
        } | null;
        nom: string | null;
        adresse: string | null;
        telephone: string | null;
        email: string | null;
        id_pharmacie: number | null;
        id_utilisateur: number;
        prenom: string | null;
        idrole: number | null;
        datecreation: Date | null;
        date_naissance: Date | null;
        genre: import(".prisma/client").$Enums.utilisateur_genre | null;
        statut_compte: import(".prisma/client").$Enums.utilisateur_statut_compte | null;
        photo_profil: string | null;
        last_active: Date | null;
    }>;
}

import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto, RegisterDto } from './dto/auth.dto';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async login(dto: LoginDto) {
    const user = await this.prisma.utilisateur.findUnique({
      where: { email: dto.email },
      include: { role: true },
    });

    if (!user || user.statut_compte !== 'Actif') {
      throw new UnauthorizedException('Email ou mot de passe incorrects.');
    }

    const passwordValid = await bcrypt.compare(dto.motdepasse, user.motdepasse || '');
    if (!passwordValid) {
      throw new UnauthorizedException('Email ou mot de passe incorrects.');
    }

    // Log connection
    await this.prisma.historique_connexion.create({
      data: {
        id_utilisateur: user.id_utilisateur,
        date_connexion: new Date(),
        adresse_ip: '127.0.0.1',
      },
    });

    // Update last_active
    await this.prisma.utilisateur.update({
      where: { id_utilisateur: user.id_utilisateur },
      data: { last_active: new Date() },
    });

    const payload = {
      sub: user.id_utilisateur,
      email: user.email,
      role: user.idrole,
      roleName: user.role?.role,
      pharmacieId: user.id_pharmacie || null,
    };

    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id_utilisateur: user.id_utilisateur,
        nom: user.nom,
        prenom: user.prenom,
        email: user.email,
        idrole: user.idrole,
        roleName: user.role?.role,
        telephone: user.telephone,
        adresse: user.adresse,
        genre: user.genre,
        date_naissance: user.date_naissance,
        photo_profil: user.photo_profil,
        id_pharmacie: user.id_pharmacie || null,
      },
    };
  }

  async register(dto: RegisterDto) {
    // Check if email already exists
    const existing = await this.prisma.utilisateur.findUnique({
      where: { email: dto.email },
    });

    if (existing) {
      throw new ConflictException('Cette adresse email est déjà utilisée.');
    }

    const hashedPassword = await bcrypt.hash(dto.motdepasse, 10);

    const user = await this.prisma.utilisateur.create({
      data: {
        nom: dto.nom,
        prenom: dto.prenom,
        email: dto.email,
        motdepasse: hashedPassword,
        telephone: dto.telephone,
        adresse: dto.adresse,
        idrole: 4, // Client par défaut
        genre: dto.genre as any,
        date_naissance: dto.date_naissance ? new Date(dto.date_naissance) : null,
        datecreation: new Date(),
      },
    });

    return {
      message: 'Inscription réussie !',
      user: {
        id_utilisateur: user.id_utilisateur,
        nom: user.nom,
        prenom: user.prenom,
        email: user.email,
      },
    };
  }

  async getProfile(userId: number) {
    const user = await this.prisma.utilisateur.findUnique({
      where: { id_utilisateur: userId },
      include: { role: true },
    });

    if (!user) {
      throw new UnauthorizedException('Utilisateur non trouvé.');
    }

    const { motdepasse, ...result } = user;
    return result;
  }
}

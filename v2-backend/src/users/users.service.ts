import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}
  async findAll(currentRole: number, filterRole?: number) {
    const where: any = {};
    if (filterRole) {
      where.idrole = filterRole;
    }

    // Restrict visibility based on role
    if (currentRole === 4) { // Client
      where.OR = [
        { idrole: 2 },
        { email: 'ai@pharmacare.com' }
      ];
    } else if (currentRole === 2) { // Pharmacien
      where.OR = [
        { idrole: 4 },
        { email: 'ai@pharmacare.com' }
      ];
    } else if (currentRole !== 1) {
      throw new ForbiddenException('Accès non autorisé');
    }



    return this.prisma.utilisateur.findMany({
      where,
      select: {
        id_utilisateur: true,
        nom: true,
        prenom: true,
        email: true,
        telephone: true,
        adresse: true,
        idrole: true,
        datecreation: true,
        genre: true,
        statut_compte: true,
        last_active: true,
        role: true,
      },
      orderBy: { datecreation: 'desc' },
    });
  }

  async findOne(id: number) {
    const user = await this.prisma.utilisateur.findUnique({
      where: { id_utilisateur: id },
      select: {
        id_utilisateur: true,
        nom: true,
        prenom: true,
        email: true,
        telephone: true,
        adresse: true,
        idrole: true,
        datecreation: true,
        date_naissance: true,
        genre: true,
        statut_compte: true,
        photo_profil: true,
        last_active: true,
        role: true,
      },
    });

    if (!user) throw new NotFoundException('Utilisateur non trouvé');
    return user;
  }

  async update(id: number, data: any, currentUserId: number, currentRole: number) {
    // Users can only update themselves, unless admin
    if (currentRole !== 1 && id !== currentUserId) {
      throw new ForbiddenException('Accès non autorisé');
    }

    const updateData: any = {};
    if (data.nom) updateData.nom = data.nom;
    if (data.prenom) updateData.prenom = data.prenom;
    if (data.telephone) updateData.telephone = data.telephone;
    if (data.adresse) updateData.adresse = data.adresse;
    if (data.genre) updateData.genre = data.genre;
    if (data.date_naissance) updateData.date_naissance = new Date(data.date_naissance);

    // Only admin can change role
    if (currentRole === 1 && data.idrole) {
      updateData.idrole = data.idrole;
    }

    // Password change
    if (data.motdepasse) {
      updateData.motdepasse = await bcrypt.hash(data.motdepasse, 10);
    }

    return this.prisma.utilisateur.update({
      where: { id_utilisateur: id },
      data: updateData,
      select: {
        id_utilisateur: true,
        nom: true,
        prenom: true,
        email: true,
        telephone: true,
        adresse: true,
        idrole: true,
        genre: true,
        statut_compte: true,
        role: true,
      },
    });
  }

  async toggleStatus(id: number, status: string) {
    return this.prisma.utilisateur.update({
      where: { id_utilisateur: id },
      data: { statut_compte: status as any },
    });
  }

  async remove(id: number) {
    return this.prisma.utilisateur.delete({
      where: { id_utilisateur: id },
    });
  }
}

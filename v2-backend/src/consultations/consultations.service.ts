import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { consultation_statut } from '@prisma/client';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class ConsultationsService {
  constructor(
    private prisma: PrismaService,
    private notificationsService: NotificationsService
  ) {}

  async create(data: any, clientId: number) {
    // Create the consultation
    const consultation = await this.prisma.consultation.create({
      data: {
        id_client: clientId,
        id_pharmacie: data.id_pharmacie,
        motif: data.motif,
        symptomes: data.symptomes,
        antecedents: data.antecedents,
        statut: consultation_statut.En_attente,
        piece_jointe: data.piece_jointe || null,
      },
      include: { client: { select: { prenom: true, nom: true } } }
    });

    // Notify pharmacists
    const pharmacists = await this.prisma.utilisateur.findMany({
      where: { id_pharmacie: data.id_pharmacie, idrole: 2 }
    });

    for (const p of pharmacists) {
      await this.notificationsService.create(
        p.id_utilisateur,
        'commande',
        `Nouvelle consultation : ${consultation.client?.prenom} - ${data.motif}`,
        data.id_pharmacie
      ).catch(e => console.error('Notif error', e));
    }

    // Create an associated conversation automatically
    const conversation = await this.prisma.conversation.create({
      data: {
        id_client: clientId,
        id_pharmacie: data.id_pharmacie,
        // The pharmacien will be linked when they accept the consultation
      },
    });

    // Link conversation back to consultation
    return this.prisma.consultation.update({
      where: { id_consultation: consultation.id_consultation },
      data: { id_conversation: conversation.id_conversation },
      include: { conversation: true },
    });
  }

  async findAll(userId: number, role: number, pharmacieId?: number) {
    const where: any = {};
    if (role === 4) { // Client
      where.id_client = userId;
    } else if (role === 2) { // Pharmacien
      where.id_pharmacie = pharmacieId;
    }
    return this.prisma.consultation.findMany({
      where,
      include: {
        client: true,
        pharmacien: true,
        pharmacie: true,
        conversation: {
          include: { messages: true }
        }
      },
      orderBy: { date_creation: 'desc' },
    });
  }

  async findOne(id: number) {
    const consultation = await this.prisma.consultation.findUnique({
      where: { id_consultation: id },
      include: {
        client: true,
        pharmacien: true,
        pharmacie: true,
        conversation: {
          include: { messages: true }
        }
      },
    });
    if (!consultation) throw new NotFoundException('Consultation non trouvée');
    return consultation;
  }

  async accept(id: number, pharmacienId: number) {
    const consultation = await this.prisma.consultation.findUnique({ where: { id_consultation: id } });
    if (!consultation) throw new NotFoundException('Consultation non trouvée');

    // Update conversation with pharmacien
    if (consultation.id_conversation) {
      await this.prisma.conversation.update({
        where: { id_conversation: consultation.id_conversation },
        data: { id_pharmacien: pharmacienId }
      });
    }

    const updated = await this.prisma.consultation.update({
      where: { id_consultation: id },
      data: {
        id_pharmacien: pharmacienId,
        statut: consultation_statut.En_cours
      },
      include: { client: true, pharmacie: true }
    });

    // Notify client
    if (updated.id_client) {
      await this.notificationsService.create(
        updated.id_client,
        'commande',
        `Votre demande de consultation a été acceptée par un pharmacien de ${updated.pharmacie?.nom}.`,
        updated.id_pharmacie || undefined
      ).catch(e => console.error('Notif error', e));
    }

    return updated;
  }

  async complete(id: number, prescriptionPath?: string) {
    return this.prisma.consultation.update({
      where: { id_consultation: id },
      data: {
        statut: consultation_statut.Termine,
        prescription_path: prescriptionPath
      }
    });
  }
}


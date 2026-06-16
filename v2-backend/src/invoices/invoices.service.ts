import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class InvoicesService {
  constructor(private prisma: PrismaService) {}

  async findAll(userId: number, role: number) {
    const where: any = {};
    if (role === 4) {
      where.id_utilisateur = userId;
    }

    return this.prisma.facture.findMany({
      where,
      include: {
        commande: {
          include: {
            detailscommande: { include: { produit: true } },
          },
        },
        utilisateur: { select: { nom: true, prenom: true, email: true, telephone: true } },
      },
      orderBy: { datefacture: 'desc' },
    });
  }

  async findOne(id: number, userId: number, role: number) {
    const invoice = await this.prisma.facture.findUnique({
      where: { id_facture: id },
      include: {
        commande: {
          include: {
            detailscommande: { include: { produit: true } },
            livraison: true,
            paiement: true,
          },
        },
        utilisateur: { select: { nom: true, prenom: true, email: true, telephone: true, adresse: true } },
      },
    });

    if (!invoice) throw new NotFoundException('Facture non trouvée');
    if (role === 4 && invoice.id_utilisateur !== userId) {
      throw new ForbiddenException('Accès non autorisé');
    }

    return invoice;
  }

  async generate(orderId: number, userId: number, role: number) {
    const order = await this.prisma.commande.findUnique({
      where: { id_commande: orderId },
    });

    if (!order) throw new NotFoundException('Commande non trouvée');

    // Only pharmacist/admin/accountant can generate invoices, or the client for their own order
    if (role === 4 && order.id_utilisateur !== userId) {
      throw new ForbiddenException('Accès non autorisé');
    }

    const invoice = await this.prisma.facture.create({
      data: {
        id_commande: orderId,
        id_utilisateur: order.id_utilisateur,
        montanttotal: order.total,
        statutfacture: 'payee',
      },
    });

    // Update order status
    await this.prisma.commande.update({
      where: { id_commande: orderId },
      data: { statutcommande: 'terminee' },
    });

    return invoice;
  }
}

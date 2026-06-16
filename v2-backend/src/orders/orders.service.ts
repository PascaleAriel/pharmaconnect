import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class OrdersService {
  constructor(
    private prisma: PrismaService,
    private notifications: NotificationsService
  ) {}

  async findAll(userId: number, role: number, pharmacieId?: number, status?: string) {
    const where: any = {};
    
    // Scoping by role
    if (role === 4) {
      // Client sees only their orders
      where.id_utilisateur = userId;
      if (pharmacieId) where.id_pharmacie = pharmacieId;
    } else if (role === 2 || role === 3) {
      // Pharmacien/Comptable: MUST be restricted to their pharmacy
      // We should get the user's pharmacyId from their profile (passed here)
      // If the passed pharmacieId is different from the one they belong to, we override it
      const user = await this.prisma.utilisateur.findUnique({ where: { id_utilisateur: userId } });
      if (user?.id_pharmacie) {
        where.id_pharmacie = user.id_pharmacie;
      } else {
        // If no pharmacy assigned to staff, they see nothing or we use the context
        where.id_pharmacie = pharmacieId;
      }
    } else if (role === 1) {
      // Admin: can see everything or filter by pharmacy
      if (pharmacieId) where.id_pharmacie = pharmacieId;
    }

    if (status) where.statutcommande = status;

    return this.prisma.commande.findMany({
      where,
      include: {
        utilisateur: { select: { nom: true, prenom: true, email: true, telephone: true } },
        detailscommande: { include: { produit: true } },
        livraison: true,
        facture: true,
        pharmacie: { select: { nom: true, id_pharmacie: true } }
      },
      orderBy: { datecommande: 'desc' },
    });
  }

  async findOne(id: number, userId: number, role: number) {
    const order = await this.prisma.commande.findUnique({
      where: { id_commande: id },
      include: {
        utilisateur: { select: { nom: true, prenom: true, email: true, telephone: true, adresse: true } },
        detailscommande: { include: { produit: { include: { categorie: true } } } },
        livraison: true,
        facture: true,
        paiement: true,
        pharmacie: true
      },
    });

    if (!order) throw new NotFoundException('Commande non trouvée');
    if (role === 4 && order.id_utilisateur !== userId) throw new ForbiddenException('Accès non autorisé');

    return order;
  }

  async create(data: any, userId: number, pharmacieId?: number) {
    const { items, methode_paiement, modelivraison, latitude, longitude, ordonnance_path, adresse_detaillee, notes_livraison } = data;

    // Calculate total
    let total = 0;
    for (const item of items) {
      const product = await this.prisma.produit.findUnique({ where: { id_produit: item.id_produit } });
      if (product) total += Number(product.prixunitaire) * item.quantite;
    }

    const deliveryParams = await this.prisma.parametres_systeme.findMany({
      where: { parametre: { in: ['frais_livraison', 'seuil_livraison_gratuite', 'tva'] } },
    });
    const paramsMap: Record<string, string> = {};
    deliveryParams.forEach((p) => (paramsMap[p.parametre] = p.valeur || '0'));

    const fraisLivraison = modelivraison === 'livraison' && total < parseInt(paramsMap['seuil_livraison_gratuite'] || '10000')
      ? parseInt(paramsMap['frais_livraison'] || '1000')
      : 0;

    const tva = parseInt(paramsMap['tva'] || '20');
    const totalWithTax = total + (total * tva) / 100 + fraisLivraison;

    // Create order
    // Map frontend payment names to Prisma Enum members
    const paymentMap: Record<string, any> = {
      'Espèces': 'Especes',
      'Orange Money': 'Orange_Money',
      'MTN MoMo': 'MTN_Mobile_Money',
      'Carte': 'Carte',
      'Virement': 'Virement'
    };

    const order = await this.prisma.commande.create({
      data: {
        id_utilisateur: userId,
        id_pharmacie: pharmacieId || data.id_pharmacie || null,
        modeachat: 'en_ligne',
        statutcommande: 'en_attente',
        total: totalWithTax,
        methode_paiement: paymentMap[methode_paiement] || methode_paiement,
        ordonnance_path: ordonnance_path || null,
      },
      include: { utilisateur: true }
    });

    // Create details and update stock
    for (const item of items) {
      const product = await this.prisma.produit.findUnique({ where: { id_produit: item.id_produit } });
      if (product) {
        await this.prisma.detailscommande.create({
          data: {
            id_commande: order.id_commande,
            id_produit: item.id_produit,
            quantite: item.quantite,
            totalcommande: Number(product.prixunitaire) * item.quantite,
          },
        });
        await this.prisma.produit.update({
          where: { id_produit: item.id_produit },
          data: { quantite_stock: { decrement: item.quantite } },
        });
      }
    }

    // Create delivery
    await this.prisma.livraison.create({
      data: {
        id_commande: order.id_commande,
        modelivraison: modelivraison === 'livraison' ? 'livraison' : 'retrait_en_pharmacie',
        statutlivraison: 'en_attente',
        latitude: latitude || null,
        longitude: longitude || null,
        adresse_detaillee: adresse_detaillee || null,
        notes_livraison: notes_livraison || null,
      },
    });

    // Notify Pharmacy Admin
    const phAdmin = await this.prisma.utilisateur.findFirst({
      where: { id_pharmacie: order.id_pharmacie, idrole: 1 }
    });
    if (phAdmin) {
      await this.notifications.create(
        phAdmin.id_utilisateur,
        'commande',
        `Nouvelle commande #${order.id_commande} reçue de ${order.utilisateur?.prenom} ${order.utilisateur?.nom}.`,
        order.id_pharmacie || undefined
      );
    }

    return order;
  }

  async updateStatus(id: number, status: string, role: number) {
    if (role !== 1 && role !== 2) throw new ForbiddenException('Accès non autorisé');

    const updatedOrder = await this.prisma.commande.update({
      where: { id_commande: id },
      data: { statutcommande: status as any },
      include: { pharmacie: true, utilisateur: true }
    });

    // If validated by pharmacist, create invoice for accountant
    if (status === 'validee') {
      await this.prisma.facture.create({
        data: {
          id_commande: updatedOrder.id_commande,
          id_utilisateur: updatedOrder.id_utilisateur,
          montanttotal: updatedOrder.total || 0,
          statutfacture: updatedOrder.methode_paiement === 'Especes' ? 'payee' : 'non_payee',
        }
      });

      // Notify Accountant
      const comptable = await this.prisma.utilisateur.findFirst({
        where: { id_pharmacie: updatedOrder.id_pharmacie, idrole: 3 }
      });
      if (comptable) {
        await this.notifications.create(
          comptable.id_utilisateur,
          'paiement',
          `Nouvelle facture générée pour la commande #${id}.`,
          updatedOrder.id_pharmacie || undefined
        );
      }
    }

    // Notify Client
    const statusLabels: any = {
      validee: 'validée',
      en_preparation: 'en cours de préparation',
      en_livraison: 'en cours de livraison',
      disponible_retrait: 'prête pour retrait',
      terminee: 'terminée',
      annulee: 'annulée',
      rejetee: 'rejetée'
    };
    
    await this.notifications.create(
      updatedOrder.id_utilisateur!,
      'commande',
      `Votre commande #${id} chez ${updatedOrder.pharmacie?.nom} est maintenant ${statusLabels[status] || status}.`,
      updatedOrder.id_pharmacie || undefined
    );

    return updatedOrder;
  }

  async cancel(id: number, userId: number) {
    const order = await this.prisma.commande.findUnique({
      where: { id_commande: id },
      include: { detailscommande: true },
    });
    if (!order) throw new NotFoundException('Commande non trouvée');
    if (order.id_utilisateur !== userId) throw new ForbiddenException('Accès non autorisé');

    for (const detail of order.detailscommande) {
      if (detail.id_produit && detail.quantite) {
        await this.prisma.produit.update({
          where: { id_produit: detail.id_produit },
          data: { quantite_stock: { increment: detail.quantite } },
        });
      }
    }

    return this.prisma.commande.update({
      where: { id_commande: id },
      data: { statutcommande: 'annulee' },
    });
  }

  async updatePrescription(id: number, path: string, userId: number) {
    const order = await this.prisma.commande.findUnique({ where: { id_commande: id } });
    if (!order) throw new NotFoundException('Commande non trouvée');
    if (order.id_utilisateur !== userId) throw new ForbiddenException('Accès non autorisé');

    return this.prisma.commande.update({
      where: { id_commande: id },
      data: { ordonnance_path: path },
    });
  }
}

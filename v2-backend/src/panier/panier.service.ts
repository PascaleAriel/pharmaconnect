import { Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PanierService {
  constructor(private prisma: PrismaService) {}

  async getOrCreate(userId: number, pharmacieId: number) {
    if (!userId || isNaN(userId)) {
      console.error(`[PanierService] Invalid userId: ${userId} (type: ${typeof userId})`);
      throw new UnauthorizedException('Utilisateur non identifié. Veuillez vous reconnecter.');
    }
    let panier = await this.prisma.panier.findUnique({
      where: { id_utilisateur_id_pharmacie: { id_utilisateur: userId, id_pharmacie: pharmacieId } },
      include: { items: { include: { produit: { include: { categorie: true } } } }, pharmacie: true },
    });
    if (!panier) {
      panier = await this.prisma.panier.create({
        data: { id_utilisateur: userId, id_pharmacie: pharmacieId },
        include: { items: { include: { produit: { include: { categorie: true } } } }, pharmacie: true },
      });
    }
    return panier;
  }

  async addItem(userId: number, pharmacieId: number, productId: number, quantite: number) {
    const panier = await this.getOrCreate(userId, pharmacieId);
    const produit = await this.prisma.produit.findFirst({ where: { id_produit: productId, id_pharmacie: pharmacieId } });
    if (!produit) throw new NotFoundException('Produit non trouvé dans cette pharmacie');
    if (produit.quantite_stock !== null && produit.quantite_stock < quantite) throw new NotFoundException('Stock insuffisant');
    const existing = await this.prisma.detailspanier.findFirst({ where: { id_panier: panier.id_panier, id_produit: productId } });
    if (existing) {
      await this.prisma.detailspanier.update({ where: { id_details: existing.id_details }, data: { quantite: existing.quantite + quantite } });
    } else {
      await this.prisma.detailspanier.create({ data: { id_panier: panier.id_panier, id_produit: productId, quantite } });
    }
    return this.getOrCreate(userId, pharmacieId);
  }

  async updateItem(userId: number, pharmacieId: number, productId: number, quantite: number) {
    const panier = await this.getOrCreate(userId, pharmacieId);
    const item = await this.prisma.detailspanier.findFirst({ where: { id_panier: panier.id_panier, id_produit: productId } });
    if (!item) throw new NotFoundException('Produit non trouvé dans le panier');
    if (quantite <= 0) { await this.prisma.detailspanier.delete({ where: { id_details: item.id_details } }); }
    else { await this.prisma.detailspanier.update({ where: { id_details: item.id_details }, data: { quantite } }); }
    return this.getOrCreate(userId, pharmacieId);
  }

  async removeItem(userId: number, pharmacieId: number, productId: number) {
    const panier = await this.getOrCreate(userId, pharmacieId);
    const item = await this.prisma.detailspanier.findFirst({ where: { id_panier: panier.id_panier, id_produit: productId } });
    if (!item) throw new NotFoundException('Produit non trouvé dans le panier');
    await this.prisma.detailspanier.delete({ where: { id_details: item.id_details } });
    return this.getOrCreate(userId, pharmacieId);
  }

  async clear(userId: number, pharmacieId: number) {
    const panier = await this.prisma.panier.findUnique({ where: { id_utilisateur_id_pharmacie: { id_utilisateur: userId, id_pharmacie: pharmacieId } } });
    if (panier) { await this.prisma.detailspanier.deleteMany({ where: { id_panier: panier.id_panier } }); }
    return { message: 'Panier vidé' };
  }

  async getCount(userId: number, pharmacieId: number) {
    if (!userId) return { count: 0 };
    const panier = await this.prisma.panier.findUnique({
      where: { id_utilisateur_id_pharmacie: { id_utilisateur: userId, id_pharmacie: pharmacieId } },
      include: { items: true },
    });
    return { count: panier?.items.reduce((s, i) => s + i.quantite, 0) || 0 };
  }
}

import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PanierService } from '../panier/panier.service';

@Injectable()
export class OrdonnancesService {
  constructor(
    private prisma: PrismaService,
    private panierService: PanierService
  ) {}

  async create(data: any, pharmacienId: number) {
    const { id_consultation, id_client, id_pharmacie, duree_traitement, recommandations, contenu_json } = data;

    // Verify consultation exists
    const consultation = await this.prisma.consultation.findUnique({
      where: { id_consultation }
    });
    if (!consultation) throw new NotFoundException('Consultation non trouvée');

    const ordonnance = await this.prisma.ordonnance.create({
      data: {
        id_consultation,
        id_client,
        id_pharmacien: pharmacienId,
        id_pharmacie,
        duree_traitement,
        recommandations,
        contenu_json
      }
    });

    // Update consultation status to Termine if not already
    await this.prisma.consultation.update({
      where: { id_consultation },
      data: { statut: 'Termine' }
    });

    return ordonnance;
  }

  async findByClient(clientId: number) {
    return this.prisma.ordonnance.findMany({
      where: { id_client: clientId },
      include: {
        pharmacien: { select: { prenom: true, nom: true } },
        pharmacie: true,
        consultation: true
      },
      orderBy: { date_creation: 'desc' }
    });
  }

  async findByPharmacy(pharmacieId: number) {
    return this.prisma.ordonnance.findMany({
      where: { id_pharmacie: pharmacieId },
      include: {
        client: { select: { prenom: true, nom: true } },
        pharmacien: { select: { prenom: true, nom: true } },
        consultation: true
      },
      orderBy: { date_creation: 'desc' }
    });
  }

  async findOne(id: number) {
    const ordonnance = await this.prisma.ordonnance.findUnique({
      where: { id_ordonnance: id },
      include: {
        client: { select: { prenom: true, nom: true } },
        pharmacien: { select: { prenom: true, nom: true } },
        pharmacie: true,
        consultation: true
      }
    });
    if (!ordonnance) throw new NotFoundException('Ordonnance non trouvée');
    return ordonnance;
  }

  async convertToCart(id: number, userId: number) {
    const ordonnance = await this.findOne(id);
    if (ordonnance.id_client !== userId) throw new BadRequestException('Cette ordonnance ne vous appartient pas');
    if (ordonnance.is_transformed) throw new BadRequestException('Cette ordonnance a déjà été convertie en panier');

    const items = ordonnance.contenu_json as any[];
    if (!items || !Array.isArray(items)) throw new BadRequestException('Contenu de l\'ordonnance invalide');

    for (const item of items) {
      // Find product by name in this pharmacy
      const produit = await this.prisma.produit.findFirst({
        where: {
          nomproduit: { contains: item.name },
          id_pharmacie: ordonnance.id_pharmacie
        }
      });

      if (produit) {
        await this.panierService.addItem(userId, ordonnance.id_pharmacie, produit.id_produit, 1);
      }
    }

    await this.prisma.ordonnance.update({
      where: { id_ordonnance: id },
      data: { is_transformed: true }
    });

    return { message: 'Produits ajoutés au panier avec succès' };
  }
}

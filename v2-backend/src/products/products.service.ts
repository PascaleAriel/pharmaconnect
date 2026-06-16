import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ProductsService {
  constructor(private prisma: PrismaService) {}

  async findAll(pharmacieId?: number, categoryId?: number, search?: string) {
    const where: any = { quantite_stock: { gt: 0 } };

    if (pharmacieId) {
      where.id_pharmacie = pharmacieId;
    }

    if (categoryId) {
      where.id_categorie = categoryId;
    }

    if (search) {
      where.nomproduit = { contains: search };
    }

    return this.prisma.produit.findMany({
      where,
      include: { 
        categorie: true,
        produit_base: true,
        pharmacie: {
          select: {
            id_pharmacie: true,
            nom: true,
            adresse: true,
            ville: true,
            telephone: true,
            latitude: true,
            longitude: true,
          }
        }
      },
      orderBy: { nomproduit: 'asc' },
    });
  }

  async findCategories() {
    return this.prisma.categorieproduit.findMany({
      orderBy: { nomcategorie: 'asc' },
    });
  }

  async findOne(id: number) {
    const product = await this.prisma.produit.findUnique({
      where: { id_produit: id },
      include: { 
        categorie: true,
        produit_base: true
      },
    });

    if (!product) {
      throw new NotFoundException('Produit non trouvé');
    }

    return product;
  }

  async create(data: any, pharmacieId?: number) {
    if (pharmacieId) {
      data.id_pharmacie = pharmacieId;
    }
    return this.prisma.produit.create({ data });
  }

  async update(id: number, data: any) {
    return this.prisma.produit.update({
      where: { id_produit: id },
      data,
    });
  }

  async remove(id: number) {
    return this.prisma.produit.delete({
      where: { id_produit: id },
    });
  }
}

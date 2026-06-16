import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CatalogService {
  constructor(private prisma: PrismaService) {}

  async findAll(search?: string, categoryId?: number) {
    const where: any = {};
    if (search) {
      where.OR = [
        { nom: { contains: search } },
        { code_barre: { contains: search } },
      ];
    }
    if (categoryId) {
      where.id_categorie = categoryId;
    }

    return this.prisma.produit_base.findMany({
      where,
      include: { categorie: true },
      orderBy: { nom: 'asc' },
    });
  }

  async findOne(id: number) {
    const product = await this.prisma.produit_base.findUnique({
      where: { id_base: id },
      include: { categorie: true },
    });
    if (!product) throw new NotFoundException('Produit non trouvé dans le catalogue');
    return product;
  }

  async create(data: any) {
    return this.prisma.produit_base.create({
      data: {
        nom: data.nom,
        description: data.description,
        image_path: data.image_path,
        id_categorie: data.id_categorie,
        code_barre: data.code_barre,
        ordonnance_requise: data.ordonnance_requise,
      },
    });
  }

  async update(id: number, data: any) {
    return this.prisma.produit_base.update({
      where: { id_base: id },
      data: {
        nom: data.nom,
        description: data.description,
        image_path: data.image_path,
        id_categorie: data.id_categorie,
        code_barre: data.code_barre,
        ordonnance_requise: data.ordonnance_requise,
      },
    });
  }

  async delete(id: number) {
    return this.prisma.produit_base.delete({
      where: { id_base: id },
    });
  }
}

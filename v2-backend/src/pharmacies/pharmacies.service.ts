import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PharmaciesService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.pharmacie.findMany({
      where: { statut: 'active' },
      orderBy: { nom: 'asc' },
    });
  }

  async findOne(id: number) {
    const pharmacie = await this.prisma.pharmacie.findUnique({
      where: { id_pharmacie: id },
    });
    if (!pharmacie) throw new NotFoundException('Pharmacie non trouvée');
    return pharmacie;
  }

  async create(data: any) {
    return this.prisma.pharmacie.create({ data });
  }

  async update(id: number, data: any) {
    return this.prisma.pharmacie.update({
      where: { id_pharmacie: id },
      data,
    });
  }

  async remove(id: number) {
    return this.prisma.pharmacie.update({
      where: { id_pharmacie: id },
      data: { statut: 'inactive' },
    });
  }
}

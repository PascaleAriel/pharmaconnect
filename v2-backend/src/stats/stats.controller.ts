import { Controller, Get, UseGuards, Req } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard, Roles } from '../auth/guards/roles.guard';

@Controller('stats')
@UseGuards(JwtAuthGuard, RolesGuard)
export class StatsController {
  constructor(private prisma: PrismaService) {}

  @Roles(1) // Admin only
  @Get('admin')
  async getAdminStats(@Req() req: any) {
    const pharmacieId = req.pharmacieId;
    const whereCommande: any = pharmacieId ? { id_pharmacie: pharmacieId } : {};
    const whereProduit: any = pharmacieId ? { id_pharmacie: pharmacieId } : {};

    const [users, products, orders, totalRevenue] = await Promise.all([
      this.prisma.utilisateur.count(pharmacieId ? { where: { id_pharmacie: pharmacieId } } : undefined),
      this.prisma.produit.count({ where: whereProduit }),
      this.prisma.commande.count({ where: whereCommande }),
      this.prisma.commande.aggregate({
        where: { ...whereCommande, statutcommande: 'terminee' },
        _sum: { total: true },
      }),
    ]);

    return {
      users,
      products,
      orders,
      revenue: totalRevenue._sum.total || 0,
    };
  }

  @Roles(2) // Pharmacien
  @Get('pharmacien')
  async getPharmaStats(@Req() req: any) {
    const pharmacieId = req.pharmacieId;
    const whereProduit: any = pharmacieId ? { id_pharmacie: pharmacieId, quantite_stock: { lte: 10 } } : { quantite_stock: { lte: 10 } };
    const whereCommande: any = pharmacieId ? { id_pharmacie: pharmacieId, statutcommande: 'en_attente' } : { statutcommande: 'en_attente' };

    const [lowStock, pendingOrders, unreadMessages] = await Promise.all([
      this.prisma.produit.count({ where: whereProduit }),
      this.prisma.commande.count({ where: whereCommande }),
      this.prisma.messagerie.count({
        where: { statutmessage: 'non_lu' },
      }),
    ]);

    return {
      lowStock,
      pendingOrders,
      unreadMessages,
      dailySales: 0,
    };
  }
}

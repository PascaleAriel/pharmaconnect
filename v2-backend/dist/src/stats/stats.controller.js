"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.StatsController = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const roles_guard_1 = require("../auth/guards/roles.guard");
let StatsController = class StatsController {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getAdminStats(req) {
        const pharmacieId = req.pharmacieId;
        const whereCommande = pharmacieId ? { id_pharmacie: pharmacieId } : {};
        const whereProduit = pharmacieId ? { id_pharmacie: pharmacieId } : {};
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
    async getPharmaStats(req) {
        const pharmacieId = req.pharmacieId;
        const whereProduit = pharmacieId ? { id_pharmacie: pharmacieId, quantite_stock: { lte: 10 } } : { quantite_stock: { lte: 10 } };
        const whereCommande = pharmacieId ? { id_pharmacie: pharmacieId, statutcommande: 'en_attente' } : { statutcommande: 'en_attente' };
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
};
exports.StatsController = StatsController;
__decorate([
    (0, roles_guard_1.Roles)(1),
    (0, common_1.Get)('admin'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], StatsController.prototype, "getAdminStats", null);
__decorate([
    (0, roles_guard_1.Roles)(2),
    (0, common_1.Get)('pharmacien'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], StatsController.prototype, "getPharmaStats", null);
exports.StatsController = StatsController = __decorate([
    (0, common_1.Controller)('stats'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], StatsController);
//# sourceMappingURL=stats.controller.js.map
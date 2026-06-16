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
Object.defineProperty(exports, "__esModule", { value: true });
exports.PanierService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let PanierService = class PanierService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getOrCreate(userId, pharmacieId) {
        if (!userId || isNaN(userId)) {
            console.error(`[PanierService] Invalid userId: ${userId} (type: ${typeof userId})`);
            throw new common_1.UnauthorizedException('Utilisateur non identifié. Veuillez vous reconnecter.');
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
    async addItem(userId, pharmacieId, productId, quantite) {
        const panier = await this.getOrCreate(userId, pharmacieId);
        const produit = await this.prisma.produit.findFirst({ where: { id_produit: productId, id_pharmacie: pharmacieId } });
        if (!produit)
            throw new common_1.NotFoundException('Produit non trouvé dans cette pharmacie');
        if (produit.quantite_stock !== null && produit.quantite_stock < quantite)
            throw new common_1.NotFoundException('Stock insuffisant');
        const existing = await this.prisma.detailspanier.findFirst({ where: { id_panier: panier.id_panier, id_produit: productId } });
        if (existing) {
            await this.prisma.detailspanier.update({ where: { id_details: existing.id_details }, data: { quantite: existing.quantite + quantite } });
        }
        else {
            await this.prisma.detailspanier.create({ data: { id_panier: panier.id_panier, id_produit: productId, quantite } });
        }
        return this.getOrCreate(userId, pharmacieId);
    }
    async updateItem(userId, pharmacieId, productId, quantite) {
        const panier = await this.getOrCreate(userId, pharmacieId);
        const item = await this.prisma.detailspanier.findFirst({ where: { id_panier: panier.id_panier, id_produit: productId } });
        if (!item)
            throw new common_1.NotFoundException('Produit non trouvé dans le panier');
        if (quantite <= 0) {
            await this.prisma.detailspanier.delete({ where: { id_details: item.id_details } });
        }
        else {
            await this.prisma.detailspanier.update({ where: { id_details: item.id_details }, data: { quantite } });
        }
        return this.getOrCreate(userId, pharmacieId);
    }
    async removeItem(userId, pharmacieId, productId) {
        const panier = await this.getOrCreate(userId, pharmacieId);
        const item = await this.prisma.detailspanier.findFirst({ where: { id_panier: panier.id_panier, id_produit: productId } });
        if (!item)
            throw new common_1.NotFoundException('Produit non trouvé dans le panier');
        await this.prisma.detailspanier.delete({ where: { id_details: item.id_details } });
        return this.getOrCreate(userId, pharmacieId);
    }
    async clear(userId, pharmacieId) {
        const panier = await this.prisma.panier.findUnique({ where: { id_utilisateur_id_pharmacie: { id_utilisateur: userId, id_pharmacie: pharmacieId } } });
        if (panier) {
            await this.prisma.detailspanier.deleteMany({ where: { id_panier: panier.id_panier } });
        }
        return { message: 'Panier vidé' };
    }
    async getCount(userId, pharmacieId) {
        if (!userId)
            return { count: 0 };
        const panier = await this.prisma.panier.findUnique({
            where: { id_utilisateur_id_pharmacie: { id_utilisateur: userId, id_pharmacie: pharmacieId } },
            include: { items: true },
        });
        return { count: panier?.items.reduce((s, i) => s + i.quantite, 0) || 0 };
    }
};
exports.PanierService = PanierService;
exports.PanierService = PanierService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], PanierService);
//# sourceMappingURL=panier.service.js.map
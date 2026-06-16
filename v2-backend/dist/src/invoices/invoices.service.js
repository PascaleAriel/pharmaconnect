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
exports.InvoicesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let InvoicesService = class InvoicesService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async findAll(userId, role) {
        const where = {};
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
    async findOne(id, userId, role) {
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
        if (!invoice)
            throw new common_1.NotFoundException('Facture non trouvée');
        if (role === 4 && invoice.id_utilisateur !== userId) {
            throw new common_1.ForbiddenException('Accès non autorisé');
        }
        return invoice;
    }
    async generate(orderId, userId, role) {
        const order = await this.prisma.commande.findUnique({
            where: { id_commande: orderId },
        });
        if (!order)
            throw new common_1.NotFoundException('Commande non trouvée');
        if (role === 4 && order.id_utilisateur !== userId) {
            throw new common_1.ForbiddenException('Accès non autorisé');
        }
        const invoice = await this.prisma.facture.create({
            data: {
                id_commande: orderId,
                id_utilisateur: order.id_utilisateur,
                montanttotal: order.total,
                statutfacture: 'payee',
            },
        });
        await this.prisma.commande.update({
            where: { id_commande: orderId },
            data: { statutcommande: 'terminee' },
        });
        return invoice;
    }
};
exports.InvoicesService = InvoicesService;
exports.InvoicesService = InvoicesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], InvoicesService);
//# sourceMappingURL=invoices.service.js.map
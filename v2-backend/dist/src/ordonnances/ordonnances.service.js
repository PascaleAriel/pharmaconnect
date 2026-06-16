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
exports.OrdonnancesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const panier_service_1 = require("../panier/panier.service");
let OrdonnancesService = class OrdonnancesService {
    prisma;
    panierService;
    constructor(prisma, panierService) {
        this.prisma = prisma;
        this.panierService = panierService;
    }
    async create(data, pharmacienId) {
        const { id_consultation, id_client, id_pharmacie, duree_traitement, recommandations, contenu_json } = data;
        const consultation = await this.prisma.consultation.findUnique({
            where: { id_consultation }
        });
        if (!consultation)
            throw new common_1.NotFoundException('Consultation non trouvée');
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
        await this.prisma.consultation.update({
            where: { id_consultation },
            data: { statut: 'Termine' }
        });
        return ordonnance;
    }
    async findByClient(clientId) {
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
    async findByPharmacy(pharmacieId) {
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
    async findOne(id) {
        const ordonnance = await this.prisma.ordonnance.findUnique({
            where: { id_ordonnance: id },
            include: {
                client: { select: { prenom: true, nom: true } },
                pharmacien: { select: { prenom: true, nom: true } },
                pharmacie: true,
                consultation: true
            }
        });
        if (!ordonnance)
            throw new common_1.NotFoundException('Ordonnance non trouvée');
        return ordonnance;
    }
    async convertToCart(id, userId) {
        const ordonnance = await this.findOne(id);
        if (ordonnance.id_client !== userId)
            throw new common_1.BadRequestException('Cette ordonnance ne vous appartient pas');
        if (ordonnance.is_transformed)
            throw new common_1.BadRequestException('Cette ordonnance a déjà été convertie en panier');
        const items = ordonnance.contenu_json;
        if (!items || !Array.isArray(items))
            throw new common_1.BadRequestException('Contenu de l\'ordonnance invalide');
        for (const item of items) {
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
};
exports.OrdonnancesService = OrdonnancesService;
exports.OrdonnancesService = OrdonnancesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        panier_service_1.PanierService])
], OrdonnancesService);
//# sourceMappingURL=ordonnances.service.js.map
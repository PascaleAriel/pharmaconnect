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
exports.ProductsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let ProductsService = class ProductsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async findAll(pharmacieId, categoryId, search) {
        const where = { quantite_stock: { gt: 0 } };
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
    async findOne(id) {
        const product = await this.prisma.produit.findUnique({
            where: { id_produit: id },
            include: {
                categorie: true,
                produit_base: true
            },
        });
        if (!product) {
            throw new common_1.NotFoundException('Produit non trouvé');
        }
        return product;
    }
    async create(data, pharmacieId) {
        if (pharmacieId) {
            data.id_pharmacie = pharmacieId;
        }
        return this.prisma.produit.create({ data });
    }
    async update(id, data) {
        return this.prisma.produit.update({
            where: { id_produit: id },
            data,
        });
    }
    async remove(id) {
        return this.prisma.produit.delete({
            where: { id_produit: id },
        });
    }
};
exports.ProductsService = ProductsService;
exports.ProductsService = ProductsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ProductsService);
//# sourceMappingURL=products.service.js.map
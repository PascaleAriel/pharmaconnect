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
exports.CatalogService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let CatalogService = class CatalogService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async findAll(search, categoryId) {
        const where = {};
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
    async findOne(id) {
        const product = await this.prisma.produit_base.findUnique({
            where: { id_base: id },
            include: { categorie: true },
        });
        if (!product)
            throw new common_1.NotFoundException('Produit non trouvé dans le catalogue');
        return product;
    }
    async create(data) {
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
    async update(id, data) {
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
    async delete(id) {
        return this.prisma.produit_base.delete({
            where: { id_base: id },
        });
    }
};
exports.CatalogService = CatalogService;
exports.CatalogService = CatalogService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], CatalogService);
//# sourceMappingURL=catalog.service.js.map
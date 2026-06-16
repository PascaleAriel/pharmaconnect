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
exports.OrdersService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const notifications_service_1 = require("../notifications/notifications.service");
let OrdersService = class OrdersService {
    prisma;
    notifications;
    constructor(prisma, notifications) {
        this.prisma = prisma;
        this.notifications = notifications;
    }
    async findAll(userId, role, pharmacieId, status) {
        const where = {};
        if (role === 4) {
            where.id_utilisateur = userId;
            if (pharmacieId)
                where.id_pharmacie = pharmacieId;
        }
        else if (role === 2 || role === 3) {
            const user = await this.prisma.utilisateur.findUnique({ where: { id_utilisateur: userId } });
            if (user?.id_pharmacie) {
                where.id_pharmacie = user.id_pharmacie;
            }
            else {
                where.id_pharmacie = pharmacieId;
            }
        }
        else if (role === 1) {
            if (pharmacieId)
                where.id_pharmacie = pharmacieId;
        }
        if (status)
            where.statutcommande = status;
        return this.prisma.commande.findMany({
            where,
            include: {
                utilisateur: { select: { nom: true, prenom: true, email: true, telephone: true } },
                detailscommande: { include: { produit: true } },
                livraison: true,
                facture: true,
                pharmacie: { select: { nom: true, id_pharmacie: true } }
            },
            orderBy: { datecommande: 'desc' },
        });
    }
    async findOne(id, userId, role) {
        const order = await this.prisma.commande.findUnique({
            where: { id_commande: id },
            include: {
                utilisateur: { select: { nom: true, prenom: true, email: true, telephone: true, adresse: true } },
                detailscommande: { include: { produit: { include: { categorie: true } } } },
                livraison: true,
                facture: true,
                paiement: true,
                pharmacie: true
            },
        });
        if (!order)
            throw new common_1.NotFoundException('Commande non trouvée');
        if (role === 4 && order.id_utilisateur !== userId)
            throw new common_1.ForbiddenException('Accès non autorisé');
        return order;
    }
    async create(data, userId, pharmacieId) {
        const { items, methode_paiement, modelivraison, latitude, longitude, ordonnance_path, adresse_detaillee, notes_livraison } = data;
        let total = 0;
        for (const item of items) {
            const product = await this.prisma.produit.findUnique({ where: { id_produit: item.id_produit } });
            if (product)
                total += Number(product.prixunitaire) * item.quantite;
        }
        const deliveryParams = await this.prisma.parametres_systeme.findMany({
            where: { parametre: { in: ['frais_livraison', 'seuil_livraison_gratuite', 'tva'] } },
        });
        const paramsMap = {};
        deliveryParams.forEach((p) => (paramsMap[p.parametre] = p.valeur || '0'));
        const fraisLivraison = modelivraison === 'livraison' && total < parseInt(paramsMap['seuil_livraison_gratuite'] || '10000')
            ? parseInt(paramsMap['frais_livraison'] || '1000')
            : 0;
        const tva = parseInt(paramsMap['tva'] || '20');
        const totalWithTax = total + (total * tva) / 100 + fraisLivraison;
        const paymentMap = {
            'Espèces': 'Especes',
            'Orange Money': 'Orange_Money',
            'MTN MoMo': 'MTN_Mobile_Money',
            'Carte': 'Carte',
            'Virement': 'Virement'
        };
        const order = await this.prisma.commande.create({
            data: {
                id_utilisateur: userId,
                id_pharmacie: pharmacieId || data.id_pharmacie || null,
                modeachat: 'en_ligne',
                statutcommande: 'en_attente',
                total: totalWithTax,
                methode_paiement: paymentMap[methode_paiement] || methode_paiement,
                ordonnance_path: ordonnance_path || null,
            },
            include: { utilisateur: true }
        });
        for (const item of items) {
            const product = await this.prisma.produit.findUnique({ where: { id_produit: item.id_produit } });
            if (product) {
                await this.prisma.detailscommande.create({
                    data: {
                        id_commande: order.id_commande,
                        id_produit: item.id_produit,
                        quantite: item.quantite,
                        totalcommande: Number(product.prixunitaire) * item.quantite,
                    },
                });
                await this.prisma.produit.update({
                    where: { id_produit: item.id_produit },
                    data: { quantite_stock: { decrement: item.quantite } },
                });
            }
        }
        await this.prisma.livraison.create({
            data: {
                id_commande: order.id_commande,
                modelivraison: modelivraison === 'livraison' ? 'livraison' : 'retrait_en_pharmacie',
                statutlivraison: 'en_attente',
                latitude: latitude || null,
                longitude: longitude || null,
                adresse_detaillee: adresse_detaillee || null,
                notes_livraison: notes_livraison || null,
            },
        });
        const phAdmin = await this.prisma.utilisateur.findFirst({
            where: { id_pharmacie: order.id_pharmacie, idrole: 1 }
        });
        if (phAdmin) {
            await this.notifications.create(phAdmin.id_utilisateur, 'commande', `Nouvelle commande #${order.id_commande} reçue de ${order.utilisateur?.prenom} ${order.utilisateur?.nom}.`, order.id_pharmacie || undefined);
        }
        return order;
    }
    async updateStatus(id, status, role) {
        if (role !== 1 && role !== 2)
            throw new common_1.ForbiddenException('Accès non autorisé');
        const updatedOrder = await this.prisma.commande.update({
            where: { id_commande: id },
            data: { statutcommande: status },
            include: { pharmacie: true, utilisateur: true }
        });
        if (status === 'validee') {
            await this.prisma.facture.create({
                data: {
                    id_commande: updatedOrder.id_commande,
                    id_utilisateur: updatedOrder.id_utilisateur,
                    montanttotal: updatedOrder.total || 0,
                    statutfacture: updatedOrder.methode_paiement === 'Especes' ? 'payee' : 'non_payee',
                }
            });
            const comptable = await this.prisma.utilisateur.findFirst({
                where: { id_pharmacie: updatedOrder.id_pharmacie, idrole: 3 }
            });
            if (comptable) {
                await this.notifications.create(comptable.id_utilisateur, 'paiement', `Nouvelle facture générée pour la commande #${id}.`, updatedOrder.id_pharmacie || undefined);
            }
        }
        const statusLabels = {
            validee: 'validée',
            en_preparation: 'en cours de préparation',
            en_livraison: 'en cours de livraison',
            disponible_retrait: 'prête pour retrait',
            terminee: 'terminée',
            annulee: 'annulée',
            rejetee: 'rejetée'
        };
        await this.notifications.create(updatedOrder.id_utilisateur, 'commande', `Votre commande #${id} chez ${updatedOrder.pharmacie?.nom} est maintenant ${statusLabels[status] || status}.`, updatedOrder.id_pharmacie || undefined);
        return updatedOrder;
    }
    async cancel(id, userId) {
        const order = await this.prisma.commande.findUnique({
            where: { id_commande: id },
            include: { detailscommande: true },
        });
        if (!order)
            throw new common_1.NotFoundException('Commande non trouvée');
        if (order.id_utilisateur !== userId)
            throw new common_1.ForbiddenException('Accès non autorisé');
        for (const detail of order.detailscommande) {
            if (detail.id_produit && detail.quantite) {
                await this.prisma.produit.update({
                    where: { id_produit: detail.id_produit },
                    data: { quantite_stock: { increment: detail.quantite } },
                });
            }
        }
        return this.prisma.commande.update({
            where: { id_commande: id },
            data: { statutcommande: 'annulee' },
        });
    }
    async updatePrescription(id, path, userId) {
        const order = await this.prisma.commande.findUnique({ where: { id_commande: id } });
        if (!order)
            throw new common_1.NotFoundException('Commande non trouvée');
        if (order.id_utilisateur !== userId)
            throw new common_1.ForbiddenException('Accès non autorisé');
        return this.prisma.commande.update({
            where: { id_commande: id },
            data: { ordonnance_path: path },
        });
    }
};
exports.OrdersService = OrdersService;
exports.OrdersService = OrdersService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        notifications_service_1.NotificationsService])
], OrdersService);
//# sourceMappingURL=orders.service.js.map
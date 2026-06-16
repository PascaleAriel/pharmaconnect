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
exports.NotificationsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const notifications_gateway_1 = require("./notifications.gateway");
let NotificationsService = class NotificationsService {
    prisma;
    gateway;
    constructor(prisma, gateway) {
        this.prisma = prisma;
        this.gateway = gateway;
    }
    async findAll(userId) {
        return this.prisma.notification.findMany({
            where: { id_utilisateur: userId },
            orderBy: { date_creation: 'desc' },
            take: 50,
        });
    }
    async getUnreadCount(userId) {
        const count = await this.prisma.notification.count({
            where: { id_utilisateur: userId, statut: 'non_lue' },
        });
        return { count };
    }
    async markRead(id, userId) {
        return this.prisma.notification.updateMany({
            where: { id_notification: id, id_utilisateur: userId },
            data: { statut: 'lue' },
        });
    }
    async markAllRead(userId) {
        return this.prisma.notification.updateMany({
            where: { id_utilisateur: userId, statut: 'non_lue' },
            data: { statut: 'lue' },
        });
    }
    async create(userId, type, contenu, pharmacieId) {
        const notification = await this.prisma.notification.create({
            data: {
                id_utilisateur: userId,
                type_notification: type,
                contenu,
                id_pharmacie: pharmacieId || null,
            },
        });
        this.gateway.sendNotification(userId, notification);
        return notification;
    }
};
exports.NotificationsService = NotificationsService;
exports.NotificationsService = NotificationsService = __decorate([
    (0, common_1.Injectable)(),
    __param(1, (0, common_1.Inject)((0, common_1.forwardRef)(() => notifications_gateway_1.NotificationsGateway))),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        notifications_gateway_1.NotificationsGateway])
], NotificationsService);
//# sourceMappingURL=notifications.service.js.map
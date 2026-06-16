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
exports.ConsultationsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const client_1 = require("@prisma/client");
const notifications_service_1 = require("../notifications/notifications.service");
let ConsultationsService = class ConsultationsService {
    prisma;
    notificationsService;
    constructor(prisma, notificationsService) {
        this.prisma = prisma;
        this.notificationsService = notificationsService;
    }
    async create(data, clientId) {
        const consultation = await this.prisma.consultation.create({
            data: {
                id_client: clientId,
                id_pharmacie: data.id_pharmacie,
                motif: data.motif,
                symptomes: data.symptomes,
                antecedents: data.antecedents,
                statut: client_1.consultation_statut.En_attente,
                piece_jointe: data.piece_jointe || null,
            },
            include: { client: { select: { prenom: true, nom: true } } }
        });
        const pharmacists = await this.prisma.utilisateur.findMany({
            where: { id_pharmacie: data.id_pharmacie, idrole: 2 }
        });
        for (const p of pharmacists) {
            await this.notificationsService.create(p.id_utilisateur, 'commande', `Nouvelle consultation : ${consultation.client?.prenom} - ${data.motif}`, data.id_pharmacie).catch(e => console.error('Notif error', e));
        }
        const conversation = await this.prisma.conversation.create({
            data: {
                id_client: clientId,
                id_pharmacie: data.id_pharmacie,
            },
        });
        return this.prisma.consultation.update({
            where: { id_consultation: consultation.id_consultation },
            data: { id_conversation: conversation.id_conversation },
            include: { conversation: true },
        });
    }
    async findAll(userId, role, pharmacieId) {
        const where = {};
        if (role === 4) {
            where.id_client = userId;
        }
        else if (role === 2) {
            where.id_pharmacie = pharmacieId;
        }
        return this.prisma.consultation.findMany({
            where,
            include: {
                client: true,
                pharmacien: true,
                pharmacie: true,
                conversation: {
                    include: { messages: true }
                }
            },
            orderBy: { date_creation: 'desc' },
        });
    }
    async findOne(id) {
        const consultation = await this.prisma.consultation.findUnique({
            where: { id_consultation: id },
            include: {
                client: true,
                pharmacien: true,
                pharmacie: true,
                conversation: {
                    include: { messages: true }
                }
            },
        });
        if (!consultation)
            throw new common_1.NotFoundException('Consultation non trouvée');
        return consultation;
    }
    async accept(id, pharmacienId) {
        const consultation = await this.prisma.consultation.findUnique({ where: { id_consultation: id } });
        if (!consultation)
            throw new common_1.NotFoundException('Consultation non trouvée');
        if (consultation.id_conversation) {
            await this.prisma.conversation.update({
                where: { id_conversation: consultation.id_conversation },
                data: { id_pharmacien: pharmacienId }
            });
        }
        const updated = await this.prisma.consultation.update({
            where: { id_consultation: id },
            data: {
                id_pharmacien: pharmacienId,
                statut: client_1.consultation_statut.En_cours
            },
            include: { client: true, pharmacie: true }
        });
        if (updated.id_client) {
            await this.notificationsService.create(updated.id_client, 'commande', `Votre demande de consultation a été acceptée par un pharmacien de ${updated.pharmacie?.nom}.`, updated.id_pharmacie || undefined).catch(e => console.error('Notif error', e));
        }
        return updated;
    }
    async complete(id, prescriptionPath) {
        return this.prisma.consultation.update({
            where: { id_consultation: id },
            data: {
                statut: client_1.consultation_statut.Termine,
                prescription_path: prescriptionPath
            }
        });
    }
};
exports.ConsultationsService = ConsultationsService;
exports.ConsultationsService = ConsultationsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        notifications_service_1.NotificationsService])
], ConsultationsService);
//# sourceMappingURL=consultations.service.js.map
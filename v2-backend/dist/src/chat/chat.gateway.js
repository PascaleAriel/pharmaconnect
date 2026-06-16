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
exports.ChatGateway = void 0;
const websockets_1 = require("@nestjs/websockets");
const socket_io_1 = require("socket.io");
const common_1 = require("@nestjs/common");
const ws_jwt_guard_1 = require("./ws-jwt.guard");
const prisma_service_1 = require("../prisma/prisma.service");
const chatbot_service_1 = require("../chatbot/chatbot.service");
let ChatGateway = class ChatGateway {
    prisma;
    chatbotService;
    server;
    constructor(prisma, chatbotService) {
        this.prisma = prisma;
        this.chatbotService = chatbotService;
    }
    async handleConnection(client) {
        console.log(`Client connected: ${client.id}`);
    }
    handleDisconnect(client) {
        console.log(`Client disconnected: ${client.id}`);
    }
    async handleMessage(data, client) {
        const senderId = client.user.sub;
        if (data.isAI || data.receiverId === 999) {
            const aiBot = await this.prisma.utilisateur.findUnique({ where: { email: 'ai@pharmacare.com' } });
            if (!aiBot)
                return;
            let conv = await this.prisma.conversation.findFirst({
                where: { id_client: senderId, id_pharmacien: aiBot.id_utilisateur }
            });
            if (!conv) {
                conv = await this.prisma.conversation.create({
                    data: {
                        id_client: senderId,
                        id_pharmacien: aiBot.id_utilisateur,
                        id_pharmacie: 1
                    }
                });
            }
            const userMessage = await this.prisma.messagerie.create({
                data: {
                    id_utilisateur: senderId,
                    id_conversation: conv.id_conversation,
                    contenumessage: data.content,
                    statutmessage: 'lu',
                    piece_jointe: data.piece_jointe || null,
                },
                include: { utilisateur: { select: { prenom: true, nom: true } } }
            });
            this.server.emit('messageReceived', userMessage);
            const aiResponseText = await this.chatbotService.generateResponse(data.content);
            const botMessage = await this.prisma.messagerie.create({
                data: {
                    id_utilisateur: aiBot.id_utilisateur,
                    id_conversation: conv.id_conversation,
                    contenumessage: aiResponseText,
                    statutmessage: 'lu',
                }
            });
            setTimeout(() => {
                this.server.emit('messageReceived', {
                    ...botMessage,
                    utilisateur: { prenom: aiBot.prenom, nom: aiBot.nom }
                });
            }, 800);
            return userMessage;
        }
        let conv = await this.prisma.conversation.findFirst({
            where: {
                OR: [
                    { id_client: senderId, id_pharmacien: data.receiverId },
                    { id_client: data.receiverId, id_pharmacien: senderId },
                ],
                ...(data.pharmacieId ? { id_pharmacie: data.pharmacieId } : {}),
            },
        });
        if (!conv) {
            conv = await this.prisma.conversation.create({
                data: {
                    id_client: senderId,
                    id_pharmacien: data.receiverId,
                    id_pharmacie: data.pharmacieId || null,
                },
            });
        }
        const message = await this.prisma.messagerie.create({
            data: {
                id_utilisateur: senderId,
                id_conversation: conv.id_conversation,
                contenumessage: data.content,
                statutmessage: 'non_lu',
                piece_jointe: data.piece_jointe || null,
            },
            include: {
                utilisateur: {
                    select: { prenom: true, nom: true }
                },
            },
        });
        this.server.emit('messageReceived', message);
        return message;
    }
};
exports.ChatGateway = ChatGateway;
__decorate([
    (0, websockets_1.WebSocketServer)(),
    __metadata("design:type", socket_io_1.Server)
], ChatGateway.prototype, "server", void 0);
__decorate([
    (0, common_1.UseGuards)(ws_jwt_guard_1.WsJwtGuard),
    (0, websockets_1.SubscribeMessage)('sendMessage'),
    __param(0, (0, websockets_1.MessageBody)()),
    __param(1, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ChatGateway.prototype, "handleMessage", null);
exports.ChatGateway = ChatGateway = __decorate([
    (0, websockets_1.WebSocketGateway)({
        cors: {
            origin: '*',
        },
    }),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        chatbot_service_1.ChatbotService])
], ChatGateway);
//# sourceMappingURL=chat.gateway.js.map
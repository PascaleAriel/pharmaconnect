import { OnGatewayConnection, OnGatewayDisconnect } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { PrismaService } from '../prisma/prisma.service';
import { ChatbotService } from '../chatbot/chatbot.service';
export declare class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
    private prisma;
    private chatbotService;
    server: Server;
    constructor(prisma: PrismaService, chatbotService: ChatbotService);
    handleConnection(client: Socket): Promise<void>;
    handleDisconnect(client: Socket): void;
    handleMessage(data: {
        receiverId: number;
        content: string;
        pharmacieId?: number;
        isAI?: boolean;
        piece_jointe?: string;
    }, client: any): Promise<({
        utilisateur: {
            nom: string | null;
            prenom: string | null;
        } | null;
    } & {
        id_utilisateur: number | null;
        statutmessage: import(".prisma/client").$Enums.messagerie_statutmessage | null;
        datemessage: Date;
        contenumessage: string | null;
        piece_jointe: string | null;
        id_message: number;
        id_conversation: number;
    }) | undefined>;
}

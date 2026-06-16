import { ConversationsService } from './conversations.service';
export declare class ConversationsController {
    private readonly conversationsService;
    constructor(conversationsService: ConversationsService);
    findAll(req: any): Promise<({
        client: {
            nom: string | null;
            adresse: string | null;
            telephone: string | null;
            email: string | null;
            id_pharmacie: number | null;
            id_utilisateur: number;
            prenom: string | null;
            motdepasse: string | null;
            idrole: number | null;
            datecreation: Date | null;
            date_naissance: Date | null;
            genre: import(".prisma/client").$Enums.utilisateur_genre | null;
            statut_compte: import(".prisma/client").$Enums.utilisateur_statut_compte | null;
            photo_profil: string | null;
            last_active: Date | null;
        } | null;
        pharmacien: {
            nom: string | null;
            adresse: string | null;
            telephone: string | null;
            email: string | null;
            id_pharmacie: number | null;
            id_utilisateur: number;
            prenom: string | null;
            motdepasse: string | null;
            idrole: number | null;
            datecreation: Date | null;
            date_naissance: Date | null;
            genre: import(".prisma/client").$Enums.utilisateur_genre | null;
            statut_compte: import(".prisma/client").$Enums.utilisateur_statut_compte | null;
            photo_profil: string | null;
            last_active: Date | null;
        } | null;
        messages: {
            id_utilisateur: number | null;
            statutmessage: import(".prisma/client").$Enums.messagerie_statutmessage | null;
            datemessage: Date;
            contenumessage: string | null;
            piece_jointe: string | null;
            id_message: number;
            id_conversation: number;
        }[];
    } & {
        id_pharmacie: number | null;
        id_conversation: number;
        id_client: number | null;
        id_pharmacien: number | null;
        dateconversation: Date | null;
    })[]>;
    getMessages(otherId: number, req: any): Promise<({
        utilisateur: {
            nom: string | null;
            id_utilisateur: number;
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
    })[]>;
}

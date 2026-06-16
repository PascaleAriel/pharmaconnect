import { ConsultationsService } from './consultations.service';
export declare class ConsultationsController {
    private readonly consultationsService;
    constructor(consultationsService: ConsultationsService);
    create(data: any, req: any): Promise<{
        conversation: {
            id_pharmacie: number | null;
            id_conversation: number;
            id_client: number | null;
            id_pharmacien: number | null;
            dateconversation: Date | null;
        } | null;
    } & {
        statut: import(".prisma/client").$Enums.consultation_statut | null;
        date_creation: Date | null;
        id_pharmacie: number | null;
        piece_jointe: string | null;
        id_conversation: number | null;
        id_client: number | null;
        id_pharmacien: number | null;
        id_consultation: number;
        date_consultation: Date | null;
        heure_consultation: string | null;
        motif: string | null;
        symptomes: string | null;
        antecedents: string | null;
        prescription_path: string | null;
    }>;
    findAll(req: any): Promise<({
        pharmacie: {
            nom: string;
            adresse: string | null;
            ville: string | null;
            telephone: string | null;
            email: string | null;
            latitude: import("@prisma/client/runtime/library").Decimal | null;
            longitude: import("@prisma/client/runtime/library").Decimal | null;
            statut: import(".prisma/client").$Enums.pharmacie_statut;
            image_path: string | null;
            description: string | null;
            date_creation: Date;
            id_pharmacie: number;
        } | null;
        conversation: ({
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
        }) | null;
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
    } & {
        statut: import(".prisma/client").$Enums.consultation_statut | null;
        date_creation: Date | null;
        id_pharmacie: number | null;
        piece_jointe: string | null;
        id_conversation: number | null;
        id_client: number | null;
        id_pharmacien: number | null;
        id_consultation: number;
        date_consultation: Date | null;
        heure_consultation: string | null;
        motif: string | null;
        symptomes: string | null;
        antecedents: string | null;
        prescription_path: string | null;
    })[]>;
    findOne(id: number): Promise<{
        pharmacie: {
            nom: string;
            adresse: string | null;
            ville: string | null;
            telephone: string | null;
            email: string | null;
            latitude: import("@prisma/client/runtime/library").Decimal | null;
            longitude: import("@prisma/client/runtime/library").Decimal | null;
            statut: import(".prisma/client").$Enums.pharmacie_statut;
            image_path: string | null;
            description: string | null;
            date_creation: Date;
            id_pharmacie: number;
        } | null;
        conversation: ({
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
        }) | null;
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
    } & {
        statut: import(".prisma/client").$Enums.consultation_statut | null;
        date_creation: Date | null;
        id_pharmacie: number | null;
        piece_jointe: string | null;
        id_conversation: number | null;
        id_client: number | null;
        id_pharmacien: number | null;
        id_consultation: number;
        date_consultation: Date | null;
        heure_consultation: string | null;
        motif: string | null;
        symptomes: string | null;
        antecedents: string | null;
        prescription_path: string | null;
    }>;
    accept(id: number, req: any): Promise<{
        pharmacie: {
            nom: string;
            adresse: string | null;
            ville: string | null;
            telephone: string | null;
            email: string | null;
            latitude: import("@prisma/client/runtime/library").Decimal | null;
            longitude: import("@prisma/client/runtime/library").Decimal | null;
            statut: import(".prisma/client").$Enums.pharmacie_statut;
            image_path: string | null;
            description: string | null;
            date_creation: Date;
            id_pharmacie: number;
        } | null;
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
    } & {
        statut: import(".prisma/client").$Enums.consultation_statut | null;
        date_creation: Date | null;
        id_pharmacie: number | null;
        piece_jointe: string | null;
        id_conversation: number | null;
        id_client: number | null;
        id_pharmacien: number | null;
        id_consultation: number;
        date_consultation: Date | null;
        heure_consultation: string | null;
        motif: string | null;
        symptomes: string | null;
        antecedents: string | null;
        prescription_path: string | null;
    }>;
    complete(id: number, path: string): Promise<{
        statut: import(".prisma/client").$Enums.consultation_statut | null;
        date_creation: Date | null;
        id_pharmacie: number | null;
        piece_jointe: string | null;
        id_conversation: number | null;
        id_client: number | null;
        id_pharmacien: number | null;
        id_consultation: number;
        date_consultation: Date | null;
        heure_consultation: string | null;
        motif: string | null;
        symptomes: string | null;
        antecedents: string | null;
        prescription_path: string | null;
    }>;
}

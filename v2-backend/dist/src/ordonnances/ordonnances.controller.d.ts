import { OrdonnancesService } from './ordonnances.service';
export declare class OrdonnancesController {
    private readonly ordonnancesService;
    constructor(ordonnancesService: OrdonnancesService);
    create(data: any, req: any): Promise<{
        date_creation: Date;
        id_pharmacie: number;
        id_client: number;
        id_pharmacien: number;
        id_consultation: number;
        duree_traitement: string | null;
        recommandations: string | null;
        contenu_json: import("@prisma/client/runtime/library").JsonValue | null;
        is_transformed: boolean;
        id_ordonnance: number;
    }>;
    findByClient(req: any): Promise<({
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
        };
        consultation: {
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
        };
        pharmacien: {
            nom: string | null;
            prenom: string | null;
        };
    } & {
        date_creation: Date;
        id_pharmacie: number;
        id_client: number;
        id_pharmacien: number;
        id_consultation: number;
        duree_traitement: string | null;
        recommandations: string | null;
        contenu_json: import("@prisma/client/runtime/library").JsonValue | null;
        is_transformed: boolean;
        id_ordonnance: number;
    })[]>;
    findByPharmacy(req: any): Promise<({
        consultation: {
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
        };
        client: {
            nom: string | null;
            prenom: string | null;
        };
        pharmacien: {
            nom: string | null;
            prenom: string | null;
        };
    } & {
        date_creation: Date;
        id_pharmacie: number;
        id_client: number;
        id_pharmacien: number;
        id_consultation: number;
        duree_traitement: string | null;
        recommandations: string | null;
        contenu_json: import("@prisma/client/runtime/library").JsonValue | null;
        is_transformed: boolean;
        id_ordonnance: number;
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
        };
        consultation: {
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
        };
        client: {
            nom: string | null;
            prenom: string | null;
        };
        pharmacien: {
            nom: string | null;
            prenom: string | null;
        };
    } & {
        date_creation: Date;
        id_pharmacie: number;
        id_client: number;
        id_pharmacien: number;
        id_consultation: number;
        duree_traitement: string | null;
        recommandations: string | null;
        contenu_json: import("@prisma/client/runtime/library").JsonValue | null;
        is_transformed: boolean;
        id_ordonnance: number;
    }>;
    convertToCart(id: number, req: any): Promise<{
        message: string;
    }>;
}

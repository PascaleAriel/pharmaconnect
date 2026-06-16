import { PanierService } from './panier.service';
export declare class PanierController {
    private panierService;
    constructor(panierService: PanierService);
    get(req: any, pharmacieId: number): Promise<{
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
        items: ({
            produit: {
                categorie: {
                    id_categorie: number;
                    reference: string | null;
                    nomcategorie: string | null;
                } | null;
            } & {
                image_path: string | null;
                description: string | null;
                id_pharmacie: number | null;
                id_produit: number;
                nomproduit: string | null;
                prixunitaire: import("@prisma/client/runtime/library").Decimal | null;
                quantite_stock: number | null;
                seuil_reapprovisionnement: number | null;
                id_categorie: number | null;
                id_produit_base: number | null;
                code_barre: string | null;
                date_expiration: Date | null;
                fabricant: string | null;
                ordonnance_requise: boolean | null;
            };
        } & {
            id_produit: number;
            id_details: number;
            quantite: number;
            id_panier: number;
        })[];
    } & {
        date_creation: Date;
        id_pharmacie: number;
        id_utilisateur: number;
        id_panier: number;
        date_maj: Date;
    }>;
    addItem(req: any, pharmacieId: number, body: {
        id_produit: number;
        quantite: number;
    }): Promise<{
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
        items: ({
            produit: {
                categorie: {
                    id_categorie: number;
                    reference: string | null;
                    nomcategorie: string | null;
                } | null;
            } & {
                image_path: string | null;
                description: string | null;
                id_pharmacie: number | null;
                id_produit: number;
                nomproduit: string | null;
                prixunitaire: import("@prisma/client/runtime/library").Decimal | null;
                quantite_stock: number | null;
                seuil_reapprovisionnement: number | null;
                id_categorie: number | null;
                id_produit_base: number | null;
                code_barre: string | null;
                date_expiration: Date | null;
                fabricant: string | null;
                ordonnance_requise: boolean | null;
            };
        } & {
            id_produit: number;
            id_details: number;
            quantite: number;
            id_panier: number;
        })[];
    } & {
        date_creation: Date;
        id_pharmacie: number;
        id_utilisateur: number;
        id_panier: number;
        date_maj: Date;
    }>;
    updateItem(req: any, pharmacieId: number, productId: number, body: {
        quantite: number;
    }): Promise<{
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
        items: ({
            produit: {
                categorie: {
                    id_categorie: number;
                    reference: string | null;
                    nomcategorie: string | null;
                } | null;
            } & {
                image_path: string | null;
                description: string | null;
                id_pharmacie: number | null;
                id_produit: number;
                nomproduit: string | null;
                prixunitaire: import("@prisma/client/runtime/library").Decimal | null;
                quantite_stock: number | null;
                seuil_reapprovisionnement: number | null;
                id_categorie: number | null;
                id_produit_base: number | null;
                code_barre: string | null;
                date_expiration: Date | null;
                fabricant: string | null;
                ordonnance_requise: boolean | null;
            };
        } & {
            id_produit: number;
            id_details: number;
            quantite: number;
            id_panier: number;
        })[];
    } & {
        date_creation: Date;
        id_pharmacie: number;
        id_utilisateur: number;
        id_panier: number;
        date_maj: Date;
    }>;
    removeItem(req: any, pharmacieId: number, productId: number): Promise<{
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
        items: ({
            produit: {
                categorie: {
                    id_categorie: number;
                    reference: string | null;
                    nomcategorie: string | null;
                } | null;
            } & {
                image_path: string | null;
                description: string | null;
                id_pharmacie: number | null;
                id_produit: number;
                nomproduit: string | null;
                prixunitaire: import("@prisma/client/runtime/library").Decimal | null;
                quantite_stock: number | null;
                seuil_reapprovisionnement: number | null;
                id_categorie: number | null;
                id_produit_base: number | null;
                code_barre: string | null;
                date_expiration: Date | null;
                fabricant: string | null;
                ordonnance_requise: boolean | null;
            };
        } & {
            id_produit: number;
            id_details: number;
            quantite: number;
            id_panier: number;
        })[];
    } & {
        date_creation: Date;
        id_pharmacie: number;
        id_utilisateur: number;
        id_panier: number;
        date_maj: Date;
    }>;
    clear(req: any, pharmacieId: number): Promise<{
        message: string;
    }>;
    getCount(req: any, pharmacieId: number): Promise<{
        count: number;
    }>;
}

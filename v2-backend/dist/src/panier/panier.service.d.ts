import { PrismaService } from '../prisma/prisma.service';
export declare class PanierService {
    private prisma;
    constructor(prisma: PrismaService);
    getOrCreate(userId: number, pharmacieId: number): Promise<{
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
    addItem(userId: number, pharmacieId: number, productId: number, quantite: number): Promise<{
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
    updateItem(userId: number, pharmacieId: number, productId: number, quantite: number): Promise<{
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
    removeItem(userId: number, pharmacieId: number, productId: number): Promise<{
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
    clear(userId: number, pharmacieId: number): Promise<{
        message: string;
    }>;
    getCount(userId: number, pharmacieId: number): Promise<{
        count: number;
    }>;
}

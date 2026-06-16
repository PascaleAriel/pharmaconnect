import { OrdersService } from './orders.service';
export declare class OrdersController {
    private ordersService;
    constructor(ordersService: OrdersService);
    findAll(req: any, status?: string): Promise<({
        pharmacie: {
            nom: string;
            id_pharmacie: number;
        } | null;
        utilisateur: {
            nom: string | null;
            telephone: string | null;
            email: string | null;
            prenom: string | null;
        } | null;
        detailscommande: ({
            produit: {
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
            } | null;
        } & {
            id_produit: number | null;
            id_commande: number | null;
            id_details: number;
            quantite: number | null;
            totalcommande: import("@prisma/client/runtime/library").Decimal | null;
        })[];
        facture: {
            id_utilisateur: number | null;
            id_commande: number | null;
            id_facture: number;
            datefacture: Date | null;
            montanttotal: import("@prisma/client/runtime/library").Decimal | null;
            statutfacture: import(".prisma/client").$Enums.facture_statutfacture | null;
        }[];
        livraison: {
            latitude: import("@prisma/client/runtime/library").Decimal | null;
            longitude: import("@prisma/client/runtime/library").Decimal | null;
            id_commande: number | null;
            modelivraison: import(".prisma/client").$Enums.livraison_modelivraison | null;
            adresse_detaillee: string | null;
            notes_livraison: string | null;
            id_livraison: number;
            id_livreur: number | null;
            adresselivraison: string | null;
            datelivraison: Date | null;
            statutlivraison: import(".prisma/client").$Enums.livraison_statutlivraison | null;
        }[];
    } & {
        id_pharmacie: number | null;
        id_utilisateur: number | null;
        id_commande: number;
        modeachat: import(".prisma/client").$Enums.commande_modeachat | null;
        statutcommande: import(".prisma/client").$Enums.commande_statutcommande | null;
        datecommande: Date | null;
        total: import("@prisma/client/runtime/library").Decimal | null;
        methode_paiement: import(".prisma/client").$Enums.commande_methode_paiement | null;
        ordonnance_path: string | null;
    })[]>;
    getClient(req: any): Promise<({
        pharmacie: {
            nom: string;
            id_pharmacie: number;
        } | null;
        utilisateur: {
            nom: string | null;
            telephone: string | null;
            email: string | null;
            prenom: string | null;
        } | null;
        detailscommande: ({
            produit: {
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
            } | null;
        } & {
            id_produit: number | null;
            id_commande: number | null;
            id_details: number;
            quantite: number | null;
            totalcommande: import("@prisma/client/runtime/library").Decimal | null;
        })[];
        facture: {
            id_utilisateur: number | null;
            id_commande: number | null;
            id_facture: number;
            datefacture: Date | null;
            montanttotal: import("@prisma/client/runtime/library").Decimal | null;
            statutfacture: import(".prisma/client").$Enums.facture_statutfacture | null;
        }[];
        livraison: {
            latitude: import("@prisma/client/runtime/library").Decimal | null;
            longitude: import("@prisma/client/runtime/library").Decimal | null;
            id_commande: number | null;
            modelivraison: import(".prisma/client").$Enums.livraison_modelivraison | null;
            adresse_detaillee: string | null;
            notes_livraison: string | null;
            id_livraison: number;
            id_livreur: number | null;
            adresselivraison: string | null;
            datelivraison: Date | null;
            statutlivraison: import(".prisma/client").$Enums.livraison_statutlivraison | null;
        }[];
    } & {
        id_pharmacie: number | null;
        id_utilisateur: number | null;
        id_commande: number;
        modeachat: import(".prisma/client").$Enums.commande_modeachat | null;
        statutcommande: import(".prisma/client").$Enums.commande_statutcommande | null;
        datecommande: Date | null;
        total: import("@prisma/client/runtime/library").Decimal | null;
        methode_paiement: import(".prisma/client").$Enums.commande_methode_paiement | null;
        ordonnance_path: string | null;
    })[]>;
    findOne(id: number, req: any): Promise<{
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
        utilisateur: {
            nom: string | null;
            adresse: string | null;
            telephone: string | null;
            email: string | null;
            prenom: string | null;
        } | null;
        detailscommande: ({
            produit: ({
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
            }) | null;
        } & {
            id_produit: number | null;
            id_commande: number | null;
            id_details: number;
            quantite: number | null;
            totalcommande: import("@prisma/client/runtime/library").Decimal | null;
        })[];
        facture: {
            id_utilisateur: number | null;
            id_commande: number | null;
            id_facture: number;
            datefacture: Date | null;
            montanttotal: import("@prisma/client/runtime/library").Decimal | null;
            statutfacture: import(".prisma/client").$Enums.facture_statutfacture | null;
        }[];
        livraison: {
            latitude: import("@prisma/client/runtime/library").Decimal | null;
            longitude: import("@prisma/client/runtime/library").Decimal | null;
            id_commande: number | null;
            modelivraison: import(".prisma/client").$Enums.livraison_modelivraison | null;
            adresse_detaillee: string | null;
            notes_livraison: string | null;
            id_livraison: number;
            id_livreur: number | null;
            adresselivraison: string | null;
            datelivraison: Date | null;
            statutlivraison: import(".prisma/client").$Enums.livraison_statutlivraison | null;
        }[];
        paiement: {
            id_commande: number | null;
            methode_paiement: import(".prisma/client").$Enums.paiement_methode_paiement | null;
            id_facture: number | null;
            id_paiement: number;
            montant: import("@prisma/client/runtime/library").Decimal | null;
            date_paiement: Date | null;
            statut_paiement: import(".prisma/client").$Enums.paiement_statut_paiement | null;
            reference_transaction: string | null;
        }[];
    } & {
        id_pharmacie: number | null;
        id_utilisateur: number | null;
        id_commande: number;
        modeachat: import(".prisma/client").$Enums.commande_modeachat | null;
        statutcommande: import(".prisma/client").$Enums.commande_statutcommande | null;
        datecommande: Date | null;
        total: import("@prisma/client/runtime/library").Decimal | null;
        methode_paiement: import(".prisma/client").$Enums.commande_methode_paiement | null;
        ordonnance_path: string | null;
    }>;
    create(data: any, req: any): Promise<{
        utilisateur: {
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
        id_pharmacie: number | null;
        id_utilisateur: number | null;
        id_commande: number;
        modeachat: import(".prisma/client").$Enums.commande_modeachat | null;
        statutcommande: import(".prisma/client").$Enums.commande_statutcommande | null;
        datecommande: Date | null;
        total: import("@prisma/client/runtime/library").Decimal | null;
        methode_paiement: import(".prisma/client").$Enums.commande_methode_paiement | null;
        ordonnance_path: string | null;
    }>;
    updateStatus(id: number, status: string, req: any): Promise<{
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
        utilisateur: {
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
        id_pharmacie: number | null;
        id_utilisateur: number | null;
        id_commande: number;
        modeachat: import(".prisma/client").$Enums.commande_modeachat | null;
        statutcommande: import(".prisma/client").$Enums.commande_statutcommande | null;
        datecommande: Date | null;
        total: import("@prisma/client/runtime/library").Decimal | null;
        methode_paiement: import(".prisma/client").$Enums.commande_methode_paiement | null;
        ordonnance_path: string | null;
    }>;
    cancel(id: number, req: any): Promise<{
        id_pharmacie: number | null;
        id_utilisateur: number | null;
        id_commande: number;
        modeachat: import(".prisma/client").$Enums.commande_modeachat | null;
        statutcommande: import(".prisma/client").$Enums.commande_statutcommande | null;
        datecommande: Date | null;
        total: import("@prisma/client/runtime/library").Decimal | null;
        methode_paiement: import(".prisma/client").$Enums.commande_methode_paiement | null;
        ordonnance_path: string | null;
    }>;
    uploadPrescription(id: number, file: Express.Multer.File, req: any): Promise<{
        id_pharmacie: number | null;
        id_utilisateur: number | null;
        id_commande: number;
        modeachat: import(".prisma/client").$Enums.commande_modeachat | null;
        statutcommande: import(".prisma/client").$Enums.commande_statutcommande | null;
        datecommande: Date | null;
        total: import("@prisma/client/runtime/library").Decimal | null;
        methode_paiement: import(".prisma/client").$Enums.commande_methode_paiement | null;
        ordonnance_path: string | null;
    }>;
}

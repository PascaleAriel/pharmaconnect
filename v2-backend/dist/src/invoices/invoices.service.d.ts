import { PrismaService } from '../prisma/prisma.service';
export declare class InvoicesService {
    private prisma;
    constructor(prisma: PrismaService);
    findAll(userId: number, role: number): Promise<({
        utilisateur: {
            nom: string | null;
            telephone: string | null;
            email: string | null;
            prenom: string | null;
        } | null;
        commande: ({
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
        }) | null;
    } & {
        id_utilisateur: number | null;
        id_commande: number | null;
        id_facture: number;
        datefacture: Date | null;
        montanttotal: import("@prisma/client/runtime/library").Decimal | null;
        statutfacture: import(".prisma/client").$Enums.facture_statutfacture | null;
    })[]>;
    findOne(id: number, userId: number, role: number): Promise<{
        utilisateur: {
            nom: string | null;
            adresse: string | null;
            telephone: string | null;
            email: string | null;
            prenom: string | null;
        } | null;
        commande: ({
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
        }) | null;
    } & {
        id_utilisateur: number | null;
        id_commande: number | null;
        id_facture: number;
        datefacture: Date | null;
        montanttotal: import("@prisma/client/runtime/library").Decimal | null;
        statutfacture: import(".prisma/client").$Enums.facture_statutfacture | null;
    }>;
    generate(orderId: number, userId: number, role: number): Promise<{
        id_utilisateur: number | null;
        id_commande: number | null;
        id_facture: number;
        datefacture: Date | null;
        montanttotal: import("@prisma/client/runtime/library").Decimal | null;
        statutfacture: import(".prisma/client").$Enums.facture_statutfacture | null;
    }>;
}

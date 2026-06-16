import { ProductsService } from './products.service';
export declare class ProductsController {
    private productsService;
    constructor(productsService: ProductsService);
    findAll(pharmacieId?: string, category?: string, search?: string): Promise<({
        pharmacie: {
            nom: string;
            adresse: string | null;
            ville: string | null;
            telephone: string | null;
            latitude: import("@prisma/client/runtime/library").Decimal | null;
            longitude: import("@prisma/client/runtime/library").Decimal | null;
            id_pharmacie: number;
        } | null;
        produit_base: {
            nom: string;
            image_path: string | null;
            description: string | null;
            date_creation: Date;
            id_categorie: number | null;
            code_barre: string | null;
            ordonnance_requise: boolean | null;
            id_base: number;
        } | null;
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
    })[]>;
    findCategories(): Promise<{
        id_categorie: number;
        reference: string | null;
        nomcategorie: string | null;
    }[]>;
    findOne(id: number): Promise<{
        produit_base: {
            nom: string;
            image_path: string | null;
            description: string | null;
            date_creation: Date;
            id_categorie: number | null;
            code_barre: string | null;
            ordonnance_requise: boolean | null;
            id_base: number;
        } | null;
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
    }>;
    create(req: any, data: any): Promise<{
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
    }>;
    update(id: number, data: any): Promise<{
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
    }>;
    remove(id: number): Promise<{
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
    }>;
}

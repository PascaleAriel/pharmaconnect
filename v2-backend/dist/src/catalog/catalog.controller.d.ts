import { CatalogService } from './catalog.service';
export declare class CatalogController {
    private readonly catalogService;
    constructor(catalogService: CatalogService);
    findAll(search?: string, categoryId?: string): Promise<({
        categorie: {
            id_categorie: number;
            reference: string | null;
            nomcategorie: string | null;
        } | null;
    } & {
        nom: string;
        image_path: string | null;
        description: string | null;
        date_creation: Date;
        id_categorie: number | null;
        code_barre: string | null;
        ordonnance_requise: boolean | null;
        id_base: number;
    })[]>;
    findOne(id: number): Promise<{
        categorie: {
            id_categorie: number;
            reference: string | null;
            nomcategorie: string | null;
        } | null;
    } & {
        nom: string;
        image_path: string | null;
        description: string | null;
        date_creation: Date;
        id_categorie: number | null;
        code_barre: string | null;
        ordonnance_requise: boolean | null;
        id_base: number;
    }>;
    create(data: any): Promise<{
        nom: string;
        image_path: string | null;
        description: string | null;
        date_creation: Date;
        id_categorie: number | null;
        code_barre: string | null;
        ordonnance_requise: boolean | null;
        id_base: number;
    }>;
    update(id: number, data: any): Promise<{
        nom: string;
        image_path: string | null;
        description: string | null;
        date_creation: Date;
        id_categorie: number | null;
        code_barre: string | null;
        ordonnance_requise: boolean | null;
        id_base: number;
    }>;
    remove(id: number): Promise<{
        nom: string;
        image_path: string | null;
        description: string | null;
        date_creation: Date;
        id_categorie: number | null;
        code_barre: string | null;
        ordonnance_requise: boolean | null;
        id_base: number;
    }>;
}

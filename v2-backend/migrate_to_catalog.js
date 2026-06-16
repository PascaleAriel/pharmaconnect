const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('--- Début de la migration vers le Catalogue Partagé ---');

  // 1. Récupérer tous les produits actuels
  const allProducts = await prisma.produit.findMany();
  console.log(`${allProducts.length} produits trouvés dans l'inventaire.`);

  // 2. Identifier les produits uniques (basés sur le code_barre s'il existe, sinon le nom)
  const catalogMap = new Map();

  for (const p of allProducts) {
    const key = p.code_barre || p.nomproduit;
    if (!catalogMap.has(key)) {
      catalogMap.set(key, {
        nom: p.nomproduit,
        description: p.description,
        image_path: p.image_path,
        id_categorie: p.id_categorie,
        code_barre: p.code_barre,
        ordonnance_requise: p.ordonnance_requise || false,
        originalIds: [p.id_produit]
      });
    } else {
      catalogMap.get(key).originalIds.push(p.id_produit);
    }
  }

  console.log(`${catalogMap.size} produits uniques identifiés pour le catalogue.`);

  // 3. Créer les entrées dans produit_base et mettre à jour les produits originaux
  for (const [key, data] of catalogMap.entries()) {
    try {
      // Créer le produit de base
      const baseProduct = await prisma.produit_base.create({
        data: {
          nom: data.nom,
          description: data.description,
          image_path: data.image_path,
          id_categorie: data.id_categorie,
          code_barre: data.code_barre,
          ordonnance_requise: data.ordonnance_requise
        }
      });

      // Mettre à jour tous les produits de cet inventaire pour pointer vers cette base
      await prisma.produit.updateMany({
        where: { id_produit: { in: data.originalIds } },
        data: { id_produit_base: baseProduct.id_base }
      });

      console.log(`✓ Migré: ${data.nom} (${data.originalIds.length} exemplaires en officines)`);
    } catch (err) {
      console.error(`✗ Erreur lors de la migration de ${data.nom}:`, err.message);
    }
  }

  console.log('--- Migration terminée avec succès ---');
}

main()
  .catch(e => console.error(e))
  .finally(() => prisma.$disconnect());

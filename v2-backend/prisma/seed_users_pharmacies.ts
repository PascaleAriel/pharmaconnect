import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('--- Début de la réinitialisation ---');

  // 1. Vider la table utilisateur (en ignorant les contraintes de clés étrangères)
  console.log('Vidage de la table utilisateur...');
  await prisma.$executeRawUnsafe('SET FOREIGN_KEY_CHECKS = 0;');
  await prisma.$executeRawUnsafe('TRUNCATE TABLE utilisateur;');
  await prisma.$executeRawUnsafe('SET FOREIGN_KEY_CHECKS = 1;');
  console.log('Table utilisateur vidée.');

  // Mot de passe commun "password123"
  const passwordHash = await bcrypt.hash('password123', 10);

  // 3. Définition des 3 nouvelles pharmacies
  const pharmaciesData = [
    {
      nom: 'Pharmacie de la Cité',
      ville: 'Douala',
      adresse: 'Cité Sic, Rond Point',
      telephone: '+237699000001',
      email: 'cite@pharmacare.com',
    },
    {
      nom: 'Pharmacie de l\'Avenir',
      ville: 'Yaoundé',
      adresse: 'Bastos, face Mairie',
      telephone: '+237699000002',
      email: 'avenir@pharmacare.com',
    },
    {
      nom: 'Pharmacie Centrale',
      ville: 'Bafoussam',
      adresse: 'Marché A',
      telephone: '+237699000003',
      email: 'centrale@pharmacare.com',
    },
  ];

  // 4. Insertion des pharmacies et de leurs utilisateurs respectifs
  for (let i = 0; i < pharmaciesData.length; i++) {
    const pharmaData = pharmaciesData[i];
    
    console.log(`\nCréation de la pharmacie : ${pharmaData.nom}...`);
    // On crée la pharmacie
    const pharmacie = await prisma.pharmacie.create({
      data: pharmaData,
    });

    if (i === 0) {
      // Création de l'Administrateur Général (lié à la première pharmacie pour respecter la contrainte)
      console.log('Création de l\'Administrateur Général...');
      await prisma.utilisateur.create({
        data: {
          nom: 'Admin',
          prenom: 'General',
          email: 'admin@pharmacare.com',
          motdepasse: passwordHash,
          idrole: 1, // Admin
          id_pharmacie: pharmacie.id_pharmacie,
          statut_compte: 'Actif',
          adresse: 'Siège PharmaCare',
          telephone: '+237600000000',
        },
      });
    }

    console.log(`Ajout des utilisateurs pour ${pharmaData.nom}...`);

    // 1 Pharmacien (role 2)
    await prisma.utilisateur.create({
      data: {
        nom: 'Pharmacien',
        prenom: `Doc ${i + 1}`,
        email: `pharmacien${i + 1}@pharmacare.com`,
        motdepasse: passwordHash,
        idrole: 2,
        id_pharmacie: pharmacie.id_pharmacie,
        statut_compte: 'Actif',
      },
    });

    // 1 Comptable (role 3)
    await prisma.utilisateur.create({
      data: {
        nom: 'Comptable',
        prenom: `Fin ${i + 1}`,
        email: `comptable${i + 1}@pharmacare.com`,
        motdepasse: passwordHash,
        idrole: 3,
        id_pharmacie: pharmacie.id_pharmacie,
        statut_compte: 'Actif',
      },
    });

    // 2 Clients (role 4) pour cette pharmacie
    for (let j = 1; j <= 2; j++) {
      await prisma.utilisateur.create({
        data: {
          nom: 'Client',
          prenom: `Test ${i + 1}-${j}`,
          email: `client${i + 1}_${j}@pharmacare.com`,
          motdepasse: passwordHash,
          idrole: 4,
          id_pharmacie: pharmacie.id_pharmacie,
          statut_compte: 'Actif',
        },
      });
    }
  }

  console.log('\n--- Réinitialisation terminée avec succès ! ---');
  console.log('Mot de passe par défaut : password123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

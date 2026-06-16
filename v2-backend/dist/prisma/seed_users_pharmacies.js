"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcrypt = __importStar(require("bcrypt"));
const prisma = new client_1.PrismaClient();
async function main() {
    console.log('--- Début de la réinitialisation ---');
    console.log('Vidage de la table utilisateur...');
    await prisma.$executeRawUnsafe('SET FOREIGN_KEY_CHECKS = 0;');
    await prisma.$executeRawUnsafe('TRUNCATE TABLE utilisateur;');
    await prisma.$executeRawUnsafe('SET FOREIGN_KEY_CHECKS = 1;');
    console.log('Table utilisateur vidée.');
    const passwordHash = await bcrypt.hash('password123', 10);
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
    for (let i = 0; i < pharmaciesData.length; i++) {
        const pharmaData = pharmaciesData[i];
        console.log(`\nCréation de la pharmacie : ${pharmaData.nom}...`);
        const pharmacie = await prisma.pharmacie.create({
            data: pharmaData,
        });
        if (i === 0) {
            console.log('Création de l\'Administrateur Général...');
            await prisma.utilisateur.create({
                data: {
                    nom: 'Admin',
                    prenom: 'General',
                    email: 'admin@pharmacare.com',
                    motdepasse: passwordHash,
                    idrole: 1,
                    id_pharmacie: pharmacie.id_pharmacie,
                    statut_compte: 'Actif',
                    adresse: 'Siège PharmaCare',
                    telephone: '+237600000000',
                },
            });
        }
        console.log(`Ajout des utilisateurs pour ${pharmaData.nom}...`);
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
//# sourceMappingURL=seed_users_pharmacies.js.map
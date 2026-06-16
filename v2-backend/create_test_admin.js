const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');
const prisma = new PrismaClient();

async function main() {
  const hashedPassword = await bcrypt.hash('password123', 10);
  
  const user = await prisma.utilisateur.upsert({
    where: { email: 'admin.pharma1@test.com' },
    update: {},
    create: {
      email: 'admin.pharma1@test.com',
      motdepasse: hashedPassword,
      nom: 'Admin',
      prenom: 'Pharmacie 1',
      idrole: 1,
      id_pharmacie: 1,
      statut_compte: 'Actif',
      datecreation: new Date()
    }
  });
  
  console.log('User created/verified:', user.email);
}

main()
  .catch(e => console.error(e))
  .finally(async () => await prisma.$disconnect());

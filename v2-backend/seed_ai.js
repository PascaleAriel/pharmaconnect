const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const aiUser = await prisma.utilisateur.upsert({
    where: { email: 'ai@pharmacare.com' },
    update: {},
    create: {
      nom: 'IA',
      prenom: 'Assistant',
      email: 'ai@pharmacare.com',
      motdepasse: 'ai_virtual_account',
      idrole: 2, // Role Pharmacien
      telephone: '000000000',
      id_pharmacie: 1, // Assign to pharmacy 1
    },
  });
  console.log('AI User created/verified:', aiUser);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

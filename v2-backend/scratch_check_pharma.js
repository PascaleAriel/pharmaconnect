const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const pharmacies = await prisma.pharmacie.findMany({
    select: { id_pharmacie: true, nom: true }
  });
  console.log(JSON.stringify(pharmacies, null, 2));
}

main().catch(e => console.error(e)).finally(() => prisma.$disconnect());

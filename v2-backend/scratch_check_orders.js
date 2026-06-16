const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const orders = await prisma.commande.findMany({
    select: { id_commande: true, id_pharmacie: true, statutcommande: true },
    orderBy: { datecommande: 'desc' },
    take: 10
  });
  console.log(JSON.stringify(orders, null, 2));
}

main().catch(e => console.error(e)).finally(() => prisma.$disconnect());

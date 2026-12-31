import "dotenv/config";
import { prisma } from "../src/config/database.js";
import { OrderStatus } from "../src/generated/prisma/client.js";
import { scoreWorkload } from "../src/orders/workload.service.js";

async function scoreOrders(): Promise<void> {
  const orders = await prisma.order.findMany({
    where: { aiWorkload: null, status: { not: OrderStatus.COMPLETED } },
  });

  for (const order of orders) {
    await scoreWorkload(order);
  }

  console.log(`Processed ${orders.length} orders`);
}

try {
  await scoreOrders();
} finally {
  await prisma.$disconnect();
}

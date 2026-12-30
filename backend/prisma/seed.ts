import "dotenv/config";
import { prisma } from "../src/config/database.js";
import { OrderStatus } from "../src/generated/prisma/client.js";

const orders = [
  {
    productName: "Steel Bracket",
    quantity: 500,
    status: OrderStatus.PENDING,
    dueDate: new Date("2027-01-15"),
  },
  {
    productName: "Hydraulic Pump",
    quantity: 40,
    status: OrderStatus.IN_PROGRESS,
    dueDate: new Date("2027-01-08"),
  },
  {
    productName: "Control Panel",
    quantity: 12,
    status: OrderStatus.COMPLETED,
    dueDate: new Date("2026-12-20"),
  },
  {
    productName: "Aluminium Housing",
    quantity: 250,
    status: OrderStatus.PENDING,
    dueDate: new Date("2027-02-01"),
  },
];

async function seed(): Promise<void> {
  if ((await prisma.order.count()) > 0) {
    console.log("Orders already exist, skipping seed");
    return;
  }

  const { count } = await prisma.order.createMany({ data: orders });
  console.log(`Seeded ${count} orders`);
}

try {
  await seed();
} finally {
  await prisma.$disconnect();
}

import bcrypt from "bcryptjs";
import "dotenv/config";
import { prisma } from "../src/config/database.js";
import { buildSeedOrders } from "./seed-orders.js";

const demoUser = {
  email: process.env.DEMO_EMAIL || "demo@test.com",
  password: process.env.DEMO_PASSWORD || "password",
};

async function seedDemoUser(): Promise<void> {
  const email = demoUser.email.toLowerCase();
  const passwordHash = await bcrypt.hash(demoUser.password, 10);

  await prisma.user.upsert({
    where: { email },
    update: { passwordHash },
    create: { email, passwordHash },
  });
  console.log(`Demo user ready: ${email}`);
}

async function seedOrders(): Promise<void> {
  if ((await prisma.order.count()) > 0) {
    console.log("Orders already exist, skipping seed");
    return;
  }

  const { count } = await prisma.order.createMany({ data: buildSeedOrders() });
  console.log(`Seeded ${count} orders`);
}

try {
  await seedDemoUser();
  await seedOrders();
} finally {
  await prisma.$disconnect();
}

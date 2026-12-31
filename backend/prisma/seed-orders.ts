import { OrderStatus } from "../src/generated/prisma/client.js";

const { PENDING, IN_PROGRESS, COMPLETED } = OrderStatus;
const DAY_IN_MS = 86_400_000;

type SeedOrder = [productName: string, quantity: number, status: OrderStatus, dueInDays: number];

const orders: SeedOrder[] = [
  ["Hydraulic Pump Assembly", 40, IN_PROGRESS, -3],
  ["Stainless Steel Flange", 600, PENDING, -1],
  ["Conveyor Drive Roller", 120, IN_PROGRESS, 0],
  ["Control Panel Enclosure", 25, PENDING, 1],
  ["Steel Mounting Bracket", 1500, IN_PROGRESS, 2],
  ["Pneumatic Cylinder", 80, PENDING, 3],
  ["Gearbox Housing", 30, IN_PROGRESS, 4],
  ["Wire Harness, 12-pin", 900, PENDING, 5],
  ["Aluminium Heat Sink", 450, IN_PROGRESS, 6],
  ["Rubber Gasket Set", 2000, PENDING, 8],
  ["Electric Motor Mount", 210, PENDING, 9],
  ["CNC Spindle Shaft", 18, IN_PROGRESS, 11],
  ["Sensor Circuit Board", 350, PENDING, 12],
  ["Safety Guard Panel", 75, PENDING, 14],
  ["Brass Valve Body", 260, IN_PROGRESS, 15],
  ["Hex Bolt Pack, M10", 5000, PENDING, 18],
  ["Cooling Fan Blade", 640, PENDING, 21],
  ["Robotic Gripper Arm", 8, PENDING, 24],
  ["Polymer Bearing Sleeve", 1200, PENDING, 28],
  ["Industrial Caster Wheel", 480, PENDING, 33],
  ["Welded Frame Base", 16, PENDING, 40],
  ["LED Indicator Module", 750, PENDING, 45],
  ["Pressure Relief Valve", 95, PENDING, 60],
  ["Cable Gland Kit", 1800, COMPLETED, -2],
  ["Aluminium Housing", 250, COMPLETED, -5],
  ["Drive Chain Sprocket", 140, COMPLETED, -8],
  ["Terminal Block Strip", 1100, COMPLETED, -12],
  ["Exhaust Duct Section", 35, COMPLETED, -15],
  ["Torque Limiter Coupling", 50, COMPLETED, -20],
  ["Machine Vice Jaw", 90, COMPLETED, -27],
];

export function buildSeedOrders(now = new Date()) {
  const today = Date.parse(now.toISOString().slice(0, 10));

  return orders.map(([productName, quantity, status, dueInDays]) => ({
    productName,
    quantity,
    status,
    dueDate: new Date(today + dueInDays * DAY_IN_MS),
  }));
}

import "server-only";
import { promises as fs } from "fs";
import path from "path";

export type LocalProduct = {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  visible: boolean;
};

export type LocalOrder = {
  id: string;
  customer: string;
  phone: string;
  total: number;
  status: string;
  createdAt: string;
};

type Database = {
  products: LocalProduct[];
  orders: LocalOrder[];
  coupons: { code: string; amount: number; active: boolean }[];
};

const dataDirectory = path.join(process.cwd(), "data");
const databaseFile = path.join(dataDirectory, "dreamdrape.json");

const seed: Database = {
  products: [],
  orders: [],
  coupons: [],
};

async function ensureDatabase() {
  await fs.mkdir(dataDirectory, { recursive: true });
  try {
    await fs.access(databaseFile);
  } catch {
    await fs.writeFile(databaseFile, JSON.stringify(seed, null, 2), "utf8");
  }
}

export async function readDatabase(): Promise<Database> {
  await ensureDatabase();
  return JSON.parse(await fs.readFile(databaseFile, "utf8")) as Database;
}

export async function writeDatabase(database: Database) {
  await ensureDatabase();
  await fs.writeFile(databaseFile, JSON.stringify(database, null, 2), "utf8");
}

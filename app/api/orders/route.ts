import { NextResponse } from "next/server";
import { readDatabase, writeDatabase, type LocalOrder } from "../../../lib/local-db";

export async function GET() {
  const database = await readDatabase();
  return NextResponse.json(database.orders);
}

export async function POST(request: Request) {
  const body = await request.json() as Omit<LocalOrder, "id" | "createdAt">;
  const database = await readDatabase();
  const order: LocalOrder = {
    id: `DD-${Date.now().toString().slice(-6)}`,
    customer: String(body.customer || ""),
    phone: String(body.phone || ""),
    total: Number(body.total || 0),
    status: "Pending",
    createdAt: new Date().toISOString().slice(0, 10),
  };
  database.orders.push(order);
  await writeDatabase(database);
  return NextResponse.json(order, { status: 201 });
}

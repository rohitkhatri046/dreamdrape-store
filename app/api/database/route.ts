import { NextResponse } from "next/server";
import { readDatabase } from "../../../lib/local-db";

export async function GET() {
  const database = await readDatabase();
  return NextResponse.json({
    provider: "local-json",
    persistentFile: "data/dreamdrape.json",
    products: database.products.length,
    orders: database.orders.length,
    coupons: database.coupons.length,
  });
}

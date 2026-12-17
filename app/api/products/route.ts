import { NextResponse } from "next/server";
import { readDatabase, writeDatabase, type LocalProduct } from "../../../lib/local-db";

export async function GET(request: Request) {
  const admin = new URL(request.url).searchParams.get("admin");
  const database = await readDatabase();
  return NextResponse.json(admin === "1" ? database.products : database.products.filter((product) => product.visible));
}

export async function POST(request: Request) {
  const body = await request.json() as Omit<LocalProduct, "id">;
  const database = await readDatabase();
  const product: LocalProduct = {
    id: `prd-${Date.now()}`,
    name: String(body.name || ""),
    category: String(body.category || "Clothing"),
    price: Number(body.price || 0),
    stock: Number(body.stock || 0),
    visible: body.visible !== false,
  };
  database.products.push(product);
  await writeDatabase(database);
  return NextResponse.json(product, { status: 201 });
}

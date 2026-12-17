import { NextResponse } from "next/server";
import { readDatabase, writeDatabase } from "../../../../lib/local-db";

export async function PUT(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const body = await request.json();
  const database = await readDatabase();
  const index = database.products.findIndex((product) => product.id === id);
  if (index === -1) return NextResponse.json({ error: "Product not found" }, { status: 404 });
  database.products[index] = {
    ...database.products[index],
    name: String(body.name ?? database.products[index].name),
    category: String(body.category ?? database.products[index].category),
    price: Number(body.price ?? database.products[index].price),
    stock: Number(body.stock ?? database.products[index].stock),
    visible: body.visible === undefined ? database.products[index].visible : Boolean(body.visible),
  };
  await writeDatabase(database);
  return NextResponse.json(database.products[index]);
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const database = await readDatabase();
  const before = database.products.length;
  database.products = database.products.filter((product) => product.id !== id);
  if (database.products.length === before) return NextResponse.json({ error: "Product not found" }, { status: 404 });
  await writeDatabase(database);
  return NextResponse.json({ success: true });
}

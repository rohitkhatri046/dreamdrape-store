import ShopClient from "./shop-client";

export const instant = false;

type ShopProduct = {
  id: string;
  name: string;
  regular_price: number;
  sale_price: number | null;
  image_url: string | null;
};

export default async function Shop() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  let products: ShopProduct[] = [];

  if (url && key) {
    const response = await fetch(
      `${url}/rest/v1/products?select=id,name,regular_price,sale_price,image_url,visible&visible=eq.true&order=created_at.desc`,
      {
        cache: "no-store",
        headers: { apikey: key, Authorization: `Bearer ${key}` },
      },
    );
    if (response.ok) products = await response.json();
  }

  return <ShopClient initialProducts={products} />;
}

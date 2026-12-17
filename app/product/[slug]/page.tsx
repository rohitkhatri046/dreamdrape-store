import ProductDetailClient from "./product-detail-client";

export const instant = false;

export default async function Product({params}:{params:Promise<{slug:string}>}) {
 const {slug}=await params;
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
 const key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
 let product=null;
 if(url&&key){
  const response=await fetch(`${url}/rest/v1/products?select=id,name,description,regular_price,sale_price,stock,image_url,visible&or=(id.eq.${slug},slug.eq.${slug})&limit=1`,{cache:"no-store",headers:{apikey:key,Authorization:`Bearer ${key}`}});
  if(response.ok){const rows=await response.json();product=rows[0]||null}
 }
 return <ProductDetailClient product={product} />;
}

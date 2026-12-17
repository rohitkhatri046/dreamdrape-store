"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, ShoppingBag, SlidersHorizontal } from "lucide-react";

type SupabaseProduct={id:string;name:string;slug:string;regular_price:number;sale_price:number|null;stock:number;visible:boolean;image_url:string|null};

export default function Shop() {
  const [category,setCategory]=useState("All");
  const [query,setQuery]=useState("");
  const [sort,setSort]=useState("newest");
  const [products,setProducts]=useState<Array<[string,string,number,string,string]>>([]);
  useEffect(()=>{
   fetch("/api/supabase-products").then(r=>r.json()).then((rows:SupabaseProduct[]|{error:string})=>{
    if(Array.isArray(rows)) setProducts(rows.map(p=>[p.name,"Clothing",Number(p.sale_price||p.regular_price),p.image_url||"","New"]));
   }).catch(()=>setProducts([]));
  },[]);
  const filtered=useMemo(()=>{
    let list=products.filter(p=>(category==="All"||p[1]===category)&&String(p[0]).toLowerCase().includes(query.toLowerCase()));
    if(sort==="low") list=[...list].sort((a,b)=>Number(a[2])-Number(b[2]));
    if(sort==="high") list=[...list].sort((a,b)=>Number(b[2])-Number(a[2]));
    return list;
  },[category,query,sort]);
  return <main className="shop-page">
    <header className="shop-nav"><a className="wordmark" href="/">DREAMDRAPE<span>PK</span></a><nav><a href="/">Home</a><a href="/shop">Shop</a></nav><a href="/cart"><ShoppingBag size={20}/></a></header>
    <div className="shop-hero"><p>DISCOVER</p><h1>The collection</h1></div>
    <div className="shop-tools">
      <div className="search"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search products"/></div>
      <select value={category} onChange={e=>setCategory(e.target.value)}><option>All</option><option>Clothing</option><option>Bags</option><option>Accessories</option></select>
      <select value={sort} onChange={e=>setSort(e.target.value)}><option value="newest">Newest</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option></select>
      <span><SlidersHorizontal size={15}/> {filtered.length} pieces</span>
    </div>
    <section className="shop-grid">
      {filtered.map((p,i)=><article key={i}><a href="/product/noor-embroidered-kurta"><div className="shop-image"><img src={String(p[3])} alt={String(p[0])}/><small>{p[4]}</small></div><p>{p[1]}</p><h3>{p[0]}</h3><strong>Rs. {Number(p[2]).toLocaleString("en-PK")}</strong></a></article>)}
      {filtered.length===0&&<p className="empty">No pieces found. Try another search.</p>}
    </section>
  </main>
}

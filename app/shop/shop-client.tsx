"use client";

import { useMemo, useState } from "react";
import { Search, ShoppingBag, SlidersHorizontal } from "lucide-react";

type ShopProduct = {
  id: string;
  name: string;
  regular_price: number;
  sale_price: number | null;
  image_url: string | null;
};

export default function ShopClient({initialProducts}:{initialProducts:ShopProduct[]}){
 const [category,setCategory]=useState("All");
 const [query,setQuery]=useState("");
 const [sort,setSort]=useState("newest");
 const [notice,setNotice]=useState("");
 const products=initialProducts.map(p=>[p.name,"Clothing",Number(p.sale_price||p.regular_price),p.image_url||"", "New",p.id] as [string,string,number,string,string,string]);
 const filtered=useMemo(()=>{
  let list=products.filter(p=>(category==="All"||p[1]===category)&&String(p[0]).toLowerCase().includes(query.toLowerCase()));
  if(sort==="low") list=[...list].sort((a,b)=>Number(a[2])-Number(b[2]));
  if(sort==="high") list=[...list].sort((a,b)=>Number(b[2])-Number(a[2]));
  return list;
 },[category,query,sort,initialProducts]);

 function addToCart(product:[string,string,number,string,string,string]){
  const cart=JSON.parse(localStorage.getItem("dreamdrape_cart")||"[]") as Array<{id:string;name:string;price:number;image:string;qty:number}>;
  const existing=cart.find(item=>item.id===product[5]);
  if(existing) existing.qty+=1;
  else cart.push({id:product[5],name:product[0],price:product[2],image:product[3],qty:1});
  localStorage.setItem("dreamdrape_cart",JSON.stringify(cart));
  setNotice(`${product[0]} added to bag`);
  window.setTimeout(()=>setNotice(""),2200);
 }

 return <main className="shop-page">
  <header className="shop-nav"><a className="wordmark" href="/">DREAMDRAPE<span>PK</span></a><nav><a href="/">Home</a><a href="/shop">Shop</a></nav><a href="/cart"><ShoppingBag size={20}/></a></header>
  {notice&&<div className="cart-notice">{notice}</div>}
  <div className="shop-hero"><p>DISCOVER</p><h1>The collection</h1></div>
  <div className="shop-tools">
   <div className="search"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search products"/></div>
   <select value={category} onChange={e=>setCategory(e.target.value)}><option>All</option><option>Clothing</option><option>Bags</option><option>Accessories</option></select>
   <select value={sort} onChange={e=>setSort(e.target.value)}><option value="newest">Newest</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option></select>
   <span><SlidersHorizontal size={15}/> {filtered.length} pieces</span>
  </div>
  <section className="shop-grid">
   {filtered.map((p)=><article key={p[5]}><a href={`/product/${p[5]}`}><div className="shop-image">{p[3]?<img src={String(p[3])} alt={String(p[0])}/>:<div className="no-image">No image</div>}<small>{p[4]}</small></div><p>{p[1]}</p><h3>{p[0]}</h3><strong>Rs. {Number(p[2]).toLocaleString("en-PK")}</strong></a><button className="shop-add" onClick={()=>addToCart(p)}>Add to bag</button></article>)}
   {filtered.length===0&&<p className="empty">No pieces found. Try another search.</p>}
  </section>
 </main>
}

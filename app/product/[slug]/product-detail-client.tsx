"use client";
import { useState } from "react";

type Product={id:string;name:string;description:string|null;regular_price:number;sale_price:number|null;stock:number;image_url:string|null};

export default function ProductDetailClient({product}:{product:Product|null}){
 const [qty,setQty]=useState(1);
 const [size,setSize]=useState("M");
 const [notice,setNotice]=useState("");
 if(!product)return <main className="simple-page"><h1>Product unavailable</h1><a href="/shop">Back to shop</a></main>;
 function addToCart(){
  const cart=JSON.parse(localStorage.getItem("dreamdrape_cart")||"[]") as Array<{id:string;name:string;price:number;image:string;qty:number}>;
  const existing=cart.find(item=>item.id===product!.id);
  if(existing)existing.qty+=qty;
  else cart.push({id:product!.id,name:product!.name,price:Number(product!.sale_price||product!.regular_price),image:product!.image_url||"",qty});
  localStorage.setItem("dreamdrape_cart",JSON.stringify(cart));setNotice("Added to bag");
 }
 const price=Number(product.sale_price||product.regular_price);
 return <main><header className="shop-nav"><a className="wordmark" href="/">DREAMDRAPE<span>PK</span></a><nav><a href="/shop">Continue shopping</a></nav><a href="/cart">Bag</a></header><section className="product-detail"><div className="gallery">{product.image_url?<img src={product.image_url} alt={product.name}/>:<div className="no-image">No image</div>}</div><div className="product-buy"><p>Clothing · Live product</p><h1>{product.name}</h1><div className="price">Rs. {price.toLocaleString("en-PK")} {product.sale_price&&<del>Rs. {Number(product.regular_price).toLocaleString("en-PK")}</del>}</div><p className="description">{product.description||"A carefully selected DreamDrape piece."}</p><div className="option-title">Size</div><div className="sizes">{["S","M","L","XL"].map(s=><button className={size===s?"selected":""} onClick={()=>setSize(s)} key={s}>{s}</button>)}</div><div className="option-title">Quantity</div><div className="qty"><button onClick={()=>setQty(Math.max(1,qty-1))}>−</button><span>{qty}</span><button onClick={()=>setQty(Math.min(product.stock||1,qty+1))}>+</button></div><div className="buy-actions"><button onClick={addToCart}>Add to bag</button><a href="/cart" className="buy-now">Buy now</a></div>{notice&&<small>{notice}</small>}</div></section><section className="demo-reviews"><p>DEMO REVIEWS · SAMPLE CONTENT</p><h2>{product.name}</h2><article><div>★★★★★</div><blockquote>“A sample review for layout preview.”</blockquote><strong>Demo customer · Not a verified purchase</strong></article><article><div>★★★★★</div><blockquote>“Sample product feedback shown for demonstration.”</blockquote><strong>Demo customer · Not a verified purchase</strong></article></section></main>
}

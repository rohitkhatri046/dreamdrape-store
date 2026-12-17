"use client";
import { useEffect, useState } from "react";

type CartItem={id:string;name:string;price:number;image:string;qty:number};

export default function Cart(){
 const [items,setItems]=useState<CartItem[]>([]);
 useEffect(()=>setItems(JSON.parse(localStorage.getItem("dreamdrape_cart")||"[]")),[]);
 function save(next:CartItem[]){setItems(next);localStorage.setItem("dreamdrape_cart",JSON.stringify(next))}
 const subtotal=items.reduce((sum,item)=>sum+item.price*item.qty,0);
 const delivery=subtotal>=7500||subtotal===0?0:250;
 return <main className="cart-page"><header className="shop-nav"><a className="wordmark" href="/">DREAMDRAPE<span>PK</span></a><nav><a href="/shop">Continue shopping</a></nav></header><h1>Your bag</h1>{items.length===0?<div className="empty-cart">Your bag is empty. <a href="/shop">Explore the collection</a></div>:<div className="cart-layout"><section className="cart-items">{items.map(item=><article key={item.id}>{item.image?<img src={item.image} alt={item.name}/>:<div className="cart-placeholder"/>}<div><p>Product</p><h2>{item.name}</h2><div className="qty"><button onClick={()=>save(items.map(i=>i.id===item.id?{...i,qty:Math.max(1,i.qty-1)}:i))}>−</button><span>{item.qty}</span><button onClick={()=>save(items.map(i=>i.id===item.id?{...i,qty:i.qty+1}:i))}>+</button></div><button className="remove-item" onClick={()=>save(items.filter(i=>i.id!==item.id))}>Remove</button></div><strong>Rs. {(item.price*item.qty).toLocaleString("en-PK")}</strong></article>)}</section><aside className="summary"><h2>Order summary</h2><div><span>Subtotal</span><b>Rs. {subtotal.toLocaleString("en-PK")}</b></div><div><span>Delivery</span><b>{delivery===0?"Complimentary":"Rs. "+delivery}</b></div><div className="total"><span>Total</span><b>Rs. {(subtotal+delivery).toLocaleString("en-PK")}</b></div><a href="/checkout" className="checkout">Proceed to checkout</a></aside></div>}</main>
}

"use client";
import { useState } from "react";

export default function Cart(){
 const [qty,setQty]=useState(1);
 const [coupon,setCoupon]=useState("");
 const [applied,setApplied]=useState(false);
 const subtotal=4850*qty;
 const discount=applied?subtotal*.1:0;
 const delivery=subtotal-discount>=7500?0:250;
 return <main className="cart-page"><header className="shop-nav"><a className="wordmark" href="/">DREAMDRAPE<span>PK</span></a><nav><a href="/shop">Continue shopping</a></nav></header><h1>Your bag</h1><div className="cart-layout"><section className="cart-items"><article><img src="https://images.unsplash.com/photo-1583391733981-849bda1d9f70?auto=format&fit=crop&w=300&q=85" alt=""/><div><p>Clothing</p><h2>Noor Embroidered Kurta</h2><small>Size: M · Ivory</small><div className="qty"><button onClick={()=>setQty(Math.max(1,qty-1))}>−</button><span>{qty}</span><button onClick={()=>setQty(qty+1)}>+</button></div></div><strong>Rs. {(subtotal).toLocaleString("en-PK")}</strong></article></section><aside className="summary"><h2>Order summary</h2><div><span>Subtotal</span><b>Rs. {subtotal.toLocaleString("en-PK")}</b></div><div><span>Delivery</span><b>{delivery===0?"Complimentary":"Rs. "+delivery}</b></div><div className="coupon"><input value={coupon} onChange={e=>setCoupon(e.target.value)} placeholder="Coupon code"/><button onClick={()=>coupon&&setApplied(true)}>Apply</button></div>{applied&&<div className="discount"><span>Discount (10%)</span><b>− Rs. {discount.toLocaleString("en-PK")}</b></div>}<div className="total"><span>Total</span><b>Rs. {(subtotal-discount+delivery).toLocaleString("en-PK")}</b></div><a href="/checkout" className="checkout">Proceed to checkout</a></aside></div></main>
}

"use client";
import { useEffect, useState } from "react";

type CartItem={id:string;name:string;price:number;qty:number};

export default function Checkout(){
 const [items,setItems]=useState<CartItem[]>([]);
 const [placed,setPlaced]=useState(false);
 const [orderId,setOrderId]=useState("");
 const [submitting,setSubmitting]=useState(false);
 useEffect(()=>setItems(JSON.parse(localStorage.getItem("dreamdrape_cart")||"[]")),[]);
 const subtotal=items.reduce((sum,item)=>sum+item.price*item.qty,0);
 const delivery=subtotal>=7500||subtotal===0?0:250;
 async function submit(e:React.FormEvent<HTMLFormElement>){
  e.preventDefault(); if(!items.length||submitting)return;
  setSubmitting(true);
  const form=new FormData(e.currentTarget);
  const response=await fetch("/api/orders",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({customer:String(form.get("name")),phone:String(form.get("phone")),email:String(form.get("email")),total:subtotal+delivery,address:String(form.get("address")),city:String(form.get("city")),postal:String(form.get("postal")),notes:String(form.get("notes"))})});
  if(response.ok){const order=await response.json();setOrderId(order.id||`DD-${Date.now().toString().slice(-6)}`);localStorage.removeItem("dreamdrape_cart");setPlaced(true)}
  setSubmitting(false);
 }
 if(placed) return <main className="confirmation"><p>ORDER CONFIRMED</p><h1>Thank you for your order.</h1><div>{orderId}</div><a href="/">Return home</a></main>;
 return <main className="checkout-page"><header className="shop-nav"><a className="wordmark" href="/">DREAMDRAPE<span>PK</span></a></header><h1>Checkout</h1>{items.length===0?<div className="empty-cart">Your bag is empty. <a href="/shop">Add products</a></div>:<form onSubmit={submit}><section><h2>Contact & delivery</h2><label>Full name<input name="name" required/></label><div className="form-row"><label>Phone number<input name="phone" required type="tel"/></label><label>Email address<input name="email" required type="email"/></label></div><label>Complete address<textarea name="address" required/></label><div className="form-row"><label>City<input name="city" required/></label><label>Postal code<input name="postal" required/></label></div><label>Order notes<textarea name="notes"/></label></section><section><h2>Payment</h2><label className="radio"><input type="radio" name="payment" defaultChecked/>Cash on Delivery</label><label className="radio"><input type="radio" name="payment"/>Bank Transfer</label><label className="radio"><input type="radio" name="payment"/>Easypaisa / JazzCash</label><div className="checkout-summary">Subtotal Rs. {subtotal.toLocaleString("en-PK")} · Delivery Rs. {delivery.toLocaleString("en-PK")} · Total Rs. {(subtotal+delivery).toLocaleString("en-PK")}</div><button type="submit" disabled={submitting}>{submitting?"Placing order...":"Place order"}</button></section></form>}</main>
}

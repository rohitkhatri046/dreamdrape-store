"use client";
import { useState } from "react";

export default function Checkout(){
 const [placed,setPlaced]=useState(false);
 if(placed) return <main className="confirmation"><p>ORDER CONFIRMED</p><h1>Thank you for your order.</h1><div>DD-{Math.floor(100000+Math.random()*900000)}</div><a href="/">Return home</a></main>;
 return <main className="checkout-page"><header className="shop-nav"><a className="wordmark" href="/">DREAMDRAPE<span>PK</span></a></header><h1>Checkout</h1><form onSubmit={e=>{e.preventDefault();setPlaced(true)}}><section><h2>Contact & delivery</h2><label>Full name<input required name="name"/></label><div className="form-row"><label>Phone number<input required type="tel"/></label><label>Email address<input required type="email"/></label></div><label>Complete address<textarea required/></label><div className="form-row"><label>City<input required/></label><label>Postal code<input required/></label></div><label>Order notes<textarea/></label></section><section><h2>Payment</h2><label className="radio"><input type="radio" name="payment" defaultChecked/>Cash on Delivery</label><label className="radio"><input type="radio" name="payment"/>Bank Transfer</label><label className="radio"><input type="radio" name="payment"/>Easypaisa / JazzCash</label><button type="submit">Place order · Rs. 5,100</button></section></form></main>
}

"use client";
import { useState } from "react";

export default function Track(){
 const [found,setFound]=useState(false);
 return <main className="simple-page track-page"><h1>Track your order</h1><p>Enter your order ID and phone number.</p><form onSubmit={e=>{e.preventDefault();setFound(true)}}><input required placeholder="Order ID"/><input required placeholder="Phone number"/><button>Track order</button></form>{found&&<div className="tracking-result"><p>ORDER DD-1048</p><h2>Confirmed</h2><ol><li className="done">Order placed</li><li className="done">Confirmed</li><li>Processing</li><li>Shipped</li><li>Delivered</li></ol></div>}</main>
}

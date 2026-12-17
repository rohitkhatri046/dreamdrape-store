"use client";
import { useState } from "react";

export default function Contact(){
 const [sent,setSent]=useState(false);
 return <main className="simple-page"><h1>We're here to help.</h1><p>dreamdrape779@gmail.com · Pakistan</p>{sent?<div className="contact-success">Thank you. Your message has been noted; we will respond by email.</div>:<form className="contact-form" onSubmit={e=>{e.preventDefault();setSent(true)}}><input required name="name" placeholder="Name"/><input required name="email" type="email" placeholder="Email"/><textarea required name="message" placeholder="How can we help?"/><button type="submit">Send message</button></form>}</main>
}

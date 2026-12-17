"use client";
import { useState } from "react";

export default function Register(){
 const [error,setError]=useState("");
 const [done,setDone]=useState(false);
 async function submit(e:React.FormEvent<HTMLFormElement>){
  e.preventDefault();setError("");
  const form=new FormData(e.currentTarget);
  const response=await fetch("/api/auth/register",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name:form.get("name"),email:form.get("email"),password:form.get("password")})});
  const data=await response.json();
  if(!response.ok){setError(data.error||"Registration failed.");return;}setDone(true);
 }
 if(done) return <main className="login"><div className="auth-success"><h1>Account created.</h1><a href="/account/login">Sign in</a></div></main>;
 return <main className="login"><form onSubmit={submit}><a className="wordmark" href="/">DREAMDRAPE<span>PK</span></a><p>CUSTOMER ACCOUNT</p><h1>Create account</h1>{error&&<small className="error">{error}</small>}<label>Full name<input name="name" required/></label><label>Email address<input name="email" type="email" required/></label><label>Password (10+ characters)<input name="password" type="password" minLength={10} required/></label><button>Create account</button><a className="auth-link" href="/account/login">Already have an account?</a></form></main>
}

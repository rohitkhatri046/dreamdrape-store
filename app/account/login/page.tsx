"use client";
import { useState } from "react";

export default function Login(){
 const [error,setError]=useState("");
 async function submit(e:React.FormEvent<HTMLFormElement>){
  e.preventDefault();setError("");
  const form=new FormData(e.currentTarget);
  const response=await fetch("/api/auth/session",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email:form.get("email"),password:form.get("password")})});
  const data=await response.json();
  if(!response.ok){setError(data.error||"Sign in failed.");return;}
  location.href=data.role==="admin"?"/admin":"/account";
 }
 return <main className="login"><form onSubmit={submit}><a className="wordmark" href="/">DREAMDRAPE<span>PK</span></a><p>CUSTOMER ACCOUNT</p><h1>Sign in</h1>{error&&<small className="error">{error}</small>}<label>Email address<input name="email" type="email" required/></label><label>Password<input name="password" type="password" required/></label><button>Sign in</button><a className="auth-link" href="/account/register">Create an account</a></form></main>
}

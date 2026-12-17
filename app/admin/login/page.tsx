"use client";
import { useState } from "react";

export default function Login(){
 const [error,setError]=useState("");
 const [loading,setLoading]=useState(false);
 async function signIn(e:React.FormEvent<HTMLFormElement>){
  e.preventDefault();setLoading(true);setError("");
  const form=new FormData(e.currentTarget);
  const response=await fetch("/api/auth/session",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email:form.get("email"),password:form.get("password")})});
  const data=await response.json();
  if(!response.ok){setError(data.error||"Sign in failed.");setLoading(false);return;}
  if(data.role!=="admin"){await fetch("/api/auth/session",{method:"DELETE"});setError("This account does not have administrator access.");setLoading(false);return;}
  location.href="/admin";
 }
 return <main className="login"><form onSubmit={signIn}><a className="wordmark" href="/">DREAMDRAPE<span>PK</span></a><p>SECURE ADMIN ACCESS</p><h1>Welcome back.</h1>{error&&<small className="error">{error}</small>}<label>Email address<input name="email" type="email" required autoComplete="username"/></label><label>Password<input name="password" type="password" required autoComplete="current-password"/></label><button disabled={loading}>{loading?"Signing in...":"Sign in securely"}</button><small>Production: set ADMIN_EMAIL, ADMIN_PASSWORD and AUTH_SECRET.</small></form></main>
}

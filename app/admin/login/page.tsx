"use client";
import { useState } from "react";
import { supabase } from "../../../lib/supabase";

export default function Login(){
 const [error,setError]=useState("");
 const [loading,setLoading]=useState(false);
 async function signIn(e:React.FormEvent<HTMLFormElement>){
  e.preventDefault();setLoading(true);setError("");
  if(!supabase){setError("Supabase is not configured.");setLoading(false);return;}
  const form=new FormData(e.currentTarget);
  const email=String(form.get("email"));
  const password=String(form.get("password"));
  const {data,error}=await supabase.auth.signInWithPassword({email,password});
  if(error||!data.user){setError(error?.message||"Sign in failed.");setLoading(false);return;}
  const {data:admin,error:adminError}=await supabase.from("admin_users").select("role").eq("id",data.user.id).eq("role","admin").maybeSingle();
  if(adminError||!admin){await supabase.auth.signOut();setError("This account does not have administrator access.");setLoading(false);return;}
  const {data:sessionData}=await supabase.auth.getSession();
  if(!sessionData.session){setError("Login session could not be persisted. Please enable browser storage/cookies and retry.");setLoading(false);return;}
  await new Promise(resolve=>setTimeout(resolve,250));
  window.location.assign("/admin");
 }
 return <main className="login"><form onSubmit={signIn}><a className="wordmark" href="/">DREAMDRAPE<span>PK</span></a><p>SECURE ADMIN ACCESS</p><h1>Welcome back.</h1>{error&&<small className="error">{error}</small>}<label>Email address<input name="email" type="email" inputMode="email" required autoComplete="username"/></label><label>Password<input name="password" type="password" required autoComplete="current-password"/></label><button type="submit" disabled={loading}>{loading?"Signing in...":"Sign in securely"}</button></form></main>
}

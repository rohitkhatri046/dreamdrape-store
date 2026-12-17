"use client";
export default function Account(){
 return <main className="simple-page"><h1>My account</h1><p>Sign in required.</p><button onClick={async()=>{await fetch("/api/auth/session",{method:"DELETE"});location.href="/account/login"}}>Sign out</button></main>
}

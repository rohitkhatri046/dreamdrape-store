import { NextRequest, NextResponse } from "next/server";

function decodeBase64Url(value:string) {
  const base64=value.replace(/-/g,"+").replace(/_/g,"/");
  const padded=base64+"=".repeat((4-base64.length%4)%4);
  return Uint8Array.from(atob(padded), c=>c.charCodeAt(0));
}

function encodeBase64Url(bytes:Uint8Array) {
  let binary="";
  bytes.forEach(byte=>binary+=String.fromCharCode(byte));
  return btoa(binary).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
}

async function validSession(cookie:string|undefined) {
  if(!cookie) return null;
  const [payload,signature,...rest]=cookie.split(".");
  if(!payload||!signature||rest.length) return null;
  const secret=process.env.AUTH_SECRET || "local-development-secret-change-before-production";
  const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(secret),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
  const actual=encodeBase64Url(new Uint8Array(await crypto.subtle.sign("HMAC",key,new TextEncoder().encode(payload))));
  if(actual!==signature) return null;
  try {
    const session=JSON.parse(new TextDecoder().decode(decodeBase64Url(payload))) as {role?:string;exp?:number};
    if(!session.exp||session.exp<Date.now()) return null;
    return session;
  } catch { return null; }
}

export async function proxy(request:NextRequest){
  const {pathname}=request.nextUrl;
  if(pathname.startsWith("/admin")&&!pathname.startsWith("/admin/login")){
    const session=await validSession(request.cookies.get("dreamdrape_session")?.value);
    if(session?.role==="admin") return NextResponse.next();
    const login=request.nextUrl.clone();login.pathname="/admin/login";login.searchParams.set("next",pathname);return NextResponse.redirect(login);
  }
  if(pathname=== "/account"){
    const session=await validSession(request.cookies.get("dreamdrape_session")?.value);
    if(session) return NextResponse.next();
    const login=request.nextUrl.clone();login.pathname="/account/login";return NextResponse.redirect(login);
  }
  return NextResponse.next();
}

export const config={matcher:["/admin/:path*","/account"]};

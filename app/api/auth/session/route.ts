import { NextResponse } from "next/server";
import { readAccounts, verifyPassword } from "../../../../lib/local-auth";

async function sign(payload:string){
 const secret=process.env.AUTH_SECRET || "local-development-secret-change-before-production";
 const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(secret),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
 const signature=await crypto.subtle.sign("HMAC",key,new TextEncoder().encode(payload));
 return Buffer.from(signature).toString("base64url");
}

export async function POST(request:Request){
 const body=await request.json() as {email?:string,password?:string};
 const email=String(body.email||"").trim().toLowerCase();
 const password=String(body.password||"");
 const account=(await readAccounts()).find(a=>a.email===email);
 if(!account||!verifyPassword(password,account)) return NextResponse.json({error:"Invalid email or password."},{status:401});
 const payload=Buffer.from(JSON.stringify({sub:account.id,role:account.role,email:account.email,exp:Date.now()+8*60*60*1000})).toString("base64url");
 const signature=await sign(payload);
 const response=NextResponse.json({name:account.name,email:account.email,role:account.role});
 response.cookies.set("dreamdrape_session",`${payload}.${signature}`,{httpOnly:true,sameSite:"lax",secure:process.env.NODE_ENV==="production",path:"/",maxAge:28800});
 return response;
}

export async function DELETE(){
 const response=NextResponse.json({success:true});
 response.cookies.set("dreamdrape_session","",{path:"/",maxAge:0});
 return response;
}

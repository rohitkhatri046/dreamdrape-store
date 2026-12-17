import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { hashPassword, readAccounts, writeAccounts } from "../../../../lib/local-auth";

export async function POST(request:Request){
 const body=await request.json() as {name?:string,email?:string,password?:string};
 const name=String(body.name||"").trim();
 const email=String(body.email||"").trim().toLowerCase();
 const password=String(body.password||"");
 if(name.length<2||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||password.length<10) return NextResponse.json({error:"Name, valid email and a 10+ character password are required."},{status:400});
 const accounts=await readAccounts();
 if(accounts.some(a=>a.email===email)) return NextResponse.json({error:"An account already exists for this email."},{status:409});
 const {hash,salt}=hashPassword(password);
 const account={id:randomUUID(),name,email,role:"customer" as const,passwordHash:hash,salt,createdAt:new Date().toISOString()};
 accounts.push(account); await writeAccounts(accounts);
 return NextResponse.json({id:account.id,name:account.name,email:account.email,role:account.role},{status:201});
}

import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function POST(request: Request) {
  const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if(!url||!key) return NextResponse.json({error:"Supabase is not configured."},{status:500});

  const body=await request.json();
  const supabase=createClient(url,key);
  const {data,error}=await supabase.rpc("create_public_order",{
    p_total:Number(body.total||0),
    p_name:String(body.customer||""),
    p_phone:String(body.phone||""),
    p_email:String(body.email||""),
    p_address:String(body.address||""),
    p_city:String(body.city||""),
    p_postal:String(body.postal||""),
    p_notes:String(body.notes||""),
  });

  if(error) return NextResponse.json({error:error.message},{status:500});
  return NextResponse.json({id:String(data||`DD-${Date.now().toString().slice(-8)}`)},{status:201});
}

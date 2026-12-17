import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function POST(request: Request) {
  const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if(!url||!key) return NextResponse.json({error:"Supabase is not configured."},{status:500});

  const body=await request.json();
  const orderNumber=`DD-${Date.now().toString().slice(-8)}`;
  const supabase=createClient(url,key);
  const {data,error}=await supabase.from("orders").insert({
    order_number:orderNumber,
    status:"Pending",
    payment_method:"Cash on Delivery",
    total:Number(body.total||0),
    address:String(body.address||""),
    city:String(body.city||""),
    postal_code:String(body.postal||""),
    notes:String(body.notes||""),
  }).select("order_number").single();

  if(error) return NextResponse.json({error:error.message},{status:500});
  return NextResponse.json({id:data?.order_number||orderNumber},{status:201});
}

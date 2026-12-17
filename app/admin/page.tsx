"use client";

import { useEffect, useState } from "react";
import { LayoutDashboard, Package, ShoppingCart, Users, TicketPercent, Settings, Search, Bell } from "lucide-react";
import { supabase } from "../../lib/supabase";

const initialOrders:string[][]=[];

export default function Admin(){
 const [side,setSide]=useState("Overview");
 const [authorized,setAuthorized]=useState(false);
 const [orders,setOrders]=useState(initialOrders);
 const [coupons,setCoupons]=useState<string[][]>([]);
 const [lowStock,setLowStock]=useState<Array<{name:string;stock:number}>>([]);
 const [totalRevenue,setTotalRevenue]=useState(0);
 const [pendingOrders,setPendingOrders]=useState(0);
 const [customerRows,setCustomerRows]=useState<Array<{id:string;name:string;phone:string;email:string}>>([]);
 const [selectedOrder,setSelectedOrder]=useState<string[]|null>(null);
 const [orderDetails,setOrderDetails]=useState<Record<string,{address:string;city:string;postal:string;notes:string;phone:string;email:string}>>({});
 const LOW_STOCK_THRESHOLD=5;
 const nav: Array<[typeof LayoutDashboard,string]>=[[LayoutDashboard,"Overview"],[Package,"Products"],[ShoppingCart,"Orders"],[Users,"Customers"],[TicketPercent,"Coupons"],[Settings,"Settings"]];

 useEffect(()=>{
  const client=supabase;
  if(!client){location.href="/admin/login";return;}
  client.auth.getSession().then(async ({data})=>{
   if(!data.session){location.href="/admin/login";return;}
   const {data:admin}=await client.from("admin_users").select("role").eq("id",data.session.user.id).eq("role","admin").maybeSingle();
   if(!admin){await client.auth.signOut();location.href="/admin/login";return;}
   const {data:inventory}=await client.from("products").select("name,stock").lte("stock",LOW_STOCK_THRESHOLD).order("stock",{ascending:true});
   setLowStock((inventory||[]).map(item=>({name:item.name,stock:Number(item.stock)})));
   const {data:orderRows}=await client.from("orders").select("order_number,total,status,created_at,customer_id,address,city,postal_code,notes").order("created_at",{ascending:false});
   const {data:customerData}=await client.from("customers").select("id,full_name,phone,email");
   const customers=(customerData||[]).map((customer:any)=>({id:customer.id,name:String(customer.full_name||"Customer"),phone:String(customer.phone||"—"),email:String(customer.email||"—")}));
   setCustomerRows(customers);
   const customerById=new Map(customers.map(customer=>[customer.id,customer]));
   const mapped=(orderRows||[]).map((order:any)=>{
    const customer=customerById.get(order.customer_id);
    return [order.order_number,String(customer?.name||"Customer"),`Rs. ${Number(order.total||0).toLocaleString("en-PK")}`,order.status||"Pending",new Date(order.created_at).toLocaleDateString("en-PK"),String(order.address||"—"),String(order.city||"—"),String(order.postal_code||"—"),String(order.notes||"—")];
   });
   setOrderDetails(Object.fromEntries((orderRows||[]).map((order:any)=>{
    const customer=customerById.get(order.customer_id);
    return [order.order_number,{address:String(order.address||"—"),city:String(order.city||"—"),postal:String(order.postal_code||"—"),notes:String(order.notes||"—"),phone:String(customer?.phone||"—"),email:String(customer?.email||"—")}];
   })));
   setOrders(mapped);
   setTotalRevenue((orderRows||[]).reduce((sum:number,order:any)=>sum+Number(order.total||0),0));
   setPendingOrders((orderRows||[]).filter((order:any)=>order.status==="Pending").length);
   setAuthorized(true);
  });
 },[]);

 if(!authorized) return <main className="login"><div className="auth-success"><h1>Checking administrator access...</h1></div></main>;

 async function updateOrderStatus(index:number,status:string){
  const orderNumber=orders[index]?.[0];
  setOrders(old=>old.map((order,i)=>i===index?order.map((value,n)=>n===3?status:value):order));
  if(supabase&&orderNumber){
   const {error}=await supabase.from("orders").update({status}).eq("order_number",orderNumber);
   if(error) alert(error.message);
  }
 }

 const overview=<><section className="metrics">{[["Total revenue","Rs. "+totalRevenue.toLocaleString("en-PK"),orders.length?"Live":"0%"],["Total orders",String(orders.length),orders.length?"Live":"0%"],["Pending",String(pendingOrders),"Needs attention"],["Low stock",String(lowStock.length),"Threshold: "+LOW_STOCK_THRESHOLD+" or fewer"]].map(x=><div key={x[0]}><p>{x[0]}</p><h2>{x[1]}</h2><small>{x[2]}</small></div>)}</section>
 <section className="analytics"><div className="chart-card"><div className="card-heading"><div><p>REVENUE</p><h3>Monthly sales</h3></div><select><option>Last 6 months</option></select></div><div className="chart"><div style={{height:"42%"}}/><div style={{height:"58%"}}/><div style={{height:"52%"}}/><div style={{height:"76%"}}/><div style={{height:"68%"}}/><div style={{height:"92%"}}/></div><div className="chart-labels"><span>Jul</span><span>Aug</span><span>Sep</span><span>Oct</span><span>Nov</span><span>Dec</span></div></div>
 <div className="stock-card"><p>INVENTORY</p><h3>Low stock alerts</h3>{lowStock.length===0?<p>No low-stock products.</p>:lowStock.map(item=><div key={item.name}><span>{item.name}</span><b>{item.stock} left</b></div>)}</div></section>
 <section className="recent"><div className="card-heading"><div><p>ORDERS</p><h3>Recent orders</h3></div><button onClick={()=>setSide("Orders")}>View all</button></div><OrderTable orders={orders.slice(0,4)} onStatus={updateOrderStatus}/></section></>;

 return <div className="admin">
  <aside><a className="wordmark" href="/">DREAMDRAPE<span>PK</span></a><nav>{nav.map(([Icon,label])=>{const I=Icon as typeof LayoutDashboard;return <button className={side===label?"active":""} onClick={()=>setSide(label)} key={label}><I size={18}/>{label}</button>})}</nav><small>Admin workspace</small></aside>
  <main><header><div><p>MONDAY, 18 DECEMBER</p><h1>{side}</h1></div><div><div className="admin-search"><Search size={16}/><input placeholder="Search"/></div><button className="bell"><Bell size={19}/></button><div className="avatar">DA</div></div></header>
  {side==="Overview"&&overview}
  {side==="Products"&&<ProductManager/>}
  {side==="Orders"&&<section className="recent"><div className="card-heading"><div><p>ORDER MANAGEMENT</p><h3>All orders</h3></div><button onClick={()=>downloadCSV(orders)}>Export CSV</button></div><OrderTable orders={orders} onStatus={updateOrderStatus} onView={row=>setSelectedOrder(row)}/>{selectedOrder&&<div className="order-detail-modal" onClick={()=>setSelectedOrder(null)}><div onClick={e=>e.stopPropagation()}><button className="modal-close" onClick={()=>setSelectedOrder(null)}>×</button><p>ORDER {selectedOrder[0]}</p><h3>Delivery details</h3><dl><dt>Customer</dt><dd>{selectedOrder[1]}</dd><dt>Phone</dt><dd>{orderDetails[selectedOrder[0]]?.phone||"—"}</dd><dt>Email</dt><dd>{orderDetails[selectedOrder[0]]?.email||"—"}</dd><dt>Address</dt><dd>{orderDetails[selectedOrder[0]]?.address||"—"}</dd><dt>City</dt><dd>{orderDetails[selectedOrder[0]]?.city||"—"}</dd><dt>Postal code</dt><dd>{orderDetails[selectedOrder[0]]?.postal||"—"}</dd><dt>Order notes</dt><dd>{orderDetails[selectedOrder[0]]?.notes||"—"}</dd></dl></div></div>}</section>}
  {side==="Customers"&&<section className="management"><h2>Customers</h2>{customerRows.length===0?<p>No customer data yet.</p>:<table><thead><tr><th>Name</th><th>Phone</th><th>Email</th></tr></thead><tbody>{customerRows.map(customer=><tr key={customer.id}><td>{customer.name}</td><td>{customer.phone}</td><td>{customer.email}</td></tr>)}</tbody></table>}</section>}
  {side==="Coupons"&&<section className="management"><div className="management-head"><h2>Discount coupons</h2><button onClick={()=>setCoupons(c=>[["NEWCODE","10%","31 Mar 2027","Active"],...c])}>+ Add coupon</button></div><table><thead><tr><th>Code</th><th>Discount</th><th>Expiry</th><th>Status</th></tr></thead><tbody>{coupons.map((c,i)=><tr key={i}>{c.map(v=><td key={v}>{v}</td>)}</tr>)}</tbody></table></section>}
  {side==="Settings"&&<section className="settings-form"><h2>Website settings</h2><label>Contact email<input defaultValue="dreamdrape779@gmail.com"/></label><label>WhatsApp number<input defaultValue="+92 300 0000000"/></label><label>Instagram URL<input defaultValue="https://instagram.com/dreamdrape.pk"/></label><div className="form-row"><label>Delivery charges<input defaultValue="250"/></label><label>Free shipping threshold<input defaultValue="7500"/></label></div><button>Save settings</button></section>}
  </main>
 </div>
}

function downloadCSV(rows:string[][]){
 const csv=rows.map(r=>r.map(v=>`"${v}"`).join(",")).join("\n");
 const url=URL.createObjectURL(new Blob([csv],{type:"text/csv"})); const a=document.createElement("a");a.href=url;a.download="dreamdrape-orders.csv";a.click();URL.revokeObjectURL(url);
}

function OrderTable({orders,onStatus,onView}:{orders:string[][];onStatus:(i:number,status:string)=>void;onView?: (row:string[])=>void}){
 return <table><thead><tr><th>Order</th><th>Customer</th><th>Total</th><th>Status</th><th>Date</th><th></th></tr></thead><tbody>{orders.map((o,i)=><tr key={o[0]}>{o.slice(0,5).map((v,n)=>n===3?<td key={n}><select value={v} onChange={e=>onStatus(i,e.target.value)} className={"status-select "+v.toLowerCase()}>{["Pending","Confirmed","Processing","Shipped","Delivered","Cancelled"].map(s=><option key={s}>{s}</option>)}</select></td>:<td key={n}>{v}</td>)}<td>{onView&&<button className="view-order" onClick={()=>onView(o)}>View details</button>}</td></tr>)}</tbody></table>
}

type AdminProduct={id:string;name:string;category:string;price:number;stock:number;visible:boolean;imageUrl:string;description:string};

function ProductManager(){
 const [products,setProducts]=useState<AdminProduct[]>([]);
 const [loading,setLoading]=useState(true);
 const [editing,setEditing]=useState<AdminProduct|null>(null);
 const [creating,setCreating]=useState(false);
 const empty={id:"",name:"",category:"Clothing",price:0,stock:0,visible:true,imageUrl:"",description:""};

 async function load(){
  setLoading(true);
  if(!supabase){setLoading(false);return;}
  const {data,error}=await supabase.from("products").select("id,name,description,category_id,regular_price,stock,visible,image_url").order("created_at",{ascending:false});
  if(error){alert(error.message);setLoading(false);return;}
  setProducts((data||[]).map(p=>({id:p.id,name:p.name,description:String(p.description||""),category:"Clothing",price:Number(p.regular_price),stock:Number(p.stock),visible:Boolean(p.visible),imageUrl:String(p.image_url||"")})));
  setLoading(false);
 }
 useEffect(()=>{load()},[]);

 async function save(product:AdminProduct){
  if(!supabase){alert("Supabase is not configured");return}
  const isNew=!product.id;
  const payload={name:product.name,description:product.description,category_id:null,regular_price:product.price,sale_price:null,stock:product.stock,visible:product.visible,image_url:product.imageUrl||null};
  const response=isNew?await supabase.from("products").insert(payload):await supabase.from("products").update(payload).eq("id",product.id);
  if(response.error){alert(response.error.message);return}
  setEditing(null);setCreating(false);await load();
 }
 async function remove(id:string){if(!confirm("Delete this product?"))return;if(!supabase)return;const {error}=await supabase.from("products").delete().eq("id",id);if(error){alert(error.message);return}await load()}

 return <section className="management">
  <div className="management-head"><h2>Product catalogue</h2><button onClick={()=>{setEditing(empty);setCreating(true)}}>+ Add product</button></div>
  {(creating||editing)&&<ProductForm product={editing||empty} isNew={creating} onSave={save} onCancel={()=>{setEditing(null);setCreating(false)}}/>}
  {loading?<p>Loading products...</p>:<table><thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Visible</th><th></th></tr></thead><tbody>{products.map(p=><tr key={p.id}><td>{p.name}</td><td>{p.category}</td><td>Rs. {p.price.toLocaleString("en-PK")}</td><td>{p.stock}</td><td>{p.visible?"Yes":"No"}</td><td className="product-actions"><button onClick={()=>{setCreating(false);setEditing(p)}}>Edit</button><button className="delete" onClick={()=>remove(p.id)}>Delete</button></td></tr>)}</tbody></table>}
 </section>
}

function ProductForm({product,isNew,onSave,onCancel}:{product:AdminProduct;isNew:boolean;onSave:(p:AdminProduct)=>void;onCancel:()=>void}){
 const [draft,setDraft]=useState(product);
 const [uploading,setUploading]=useState(false);
 async function uploadImage(file?:File){
  if(!file||!supabase)return;
  setUploading(true);
  const safeName=file.name.replace(/[^a-zA-Z0-9._-]/g,"-");
  const path=`${crypto.randomUUID()}-${safeName}`;
  const {error}=await supabase.storage.from("product-images").upload(path,file,{cacheControl:"3600",upsert:false});
  if(error){alert(error.message);setUploading(false);return;}
  const {data}=supabase.storage.from("product-images").getPublicUrl(path);
  setDraft({...draft,imageUrl:data.publicUrl});
  setUploading(false);
 }
 return <div className="product-form"><h3>{isNew?"Add product":"Edit product"}</h3><div className="product-form-grid"><label>Name<input value={draft.name} onChange={e=>setDraft({...draft,name:e.target.value})}/></label><label>Category<select value={draft.category} onChange={e=>setDraft({...draft,category:e.target.value})}><option>Clothing</option><option>Bags</option><option>Accessories</option></select></label><label>Price<input type="number" value={draft.price} onChange={e=>setDraft({...draft,price:Number(e.target.value)})}/></label><label>Stock<input type="number" value={draft.stock} onChange={e=>setDraft({...draft,stock:Number(e.target.value)})}/></label></div><label className="product-description">Product details<textarea rows={5} value={draft.description} onChange={e=>setDraft({...draft,description:e.target.value})} placeholder="Fabric, size, dimensions, care instructions, and other details"/></label><label className="image-upload">Product image<input type="file" accept="image/*" onChange={e=>uploadImage(e.target.files?.[0])}/>{uploading&&<small>Uploading...</small>}</label>{draft.imageUrl&&<img className="product-preview" src={draft.imageUrl} alt="Product preview"/>}<label className="visible-check"><input type="checkbox" checked={draft.visible} onChange={e=>setDraft({...draft,visible:e.target.checked})}/> Visible on website</label><div className="product-form-actions"><button onClick={onCancel}>Cancel</button><button className="save" onClick={()=>onSave(draft)} disabled={!draft.name.trim()||uploading}>Save product</button></div></div>
}

"use client";

import { useEffect, useState } from "react";
import { LayoutDashboard, Package, ShoppingCart, Users, TicketPercent, Settings, Search, Bell } from "lucide-react";

const initialOrders:string[][]=[];

export default function Admin(){
 const [side,setSide]=useState("Overview");
 const [orders,setOrders]=useState(initialOrders);
 const [coupons,setCoupons]=useState<string[][]>([]);
 const nav: Array<[typeof LayoutDashboard,string]>=[[LayoutDashboard,"Overview"],[Package,"Products"],[ShoppingCart,"Orders"],[Users,"Customers"],[TicketPercent,"Coupons"],[Settings,"Settings"]];

 const overview=<><section className="metrics">{[["Total revenue","Rs. 0","0%"],["Total orders","0","0%"],["Pending","0","No pending orders"],["Low stock","0","Inventory"]].map(x=><div key={x[0]}><p>{x[0]}</p><h2>{x[1]}</h2><small>{x[2]}</small></div>)}</section>
 <section className="analytics"><div className="chart-card"><div className="card-heading"><div><p>REVENUE</p><h3>Monthly sales</h3></div><select><option>Last 6 months</option></select></div><div className="chart"><div style={{height:"42%"}}/><div style={{height:"58%"}}/><div style={{height:"52%"}}/><div style={{height:"76%"}}/><div style={{height:"68%"}}/><div style={{height:"92%"}}/></div><div className="chart-labels"><span>Jul</span><span>Aug</span><span>Sep</span><span>Oct</span><span>Nov</span><span>Dec</span></div></div>
 <div className="stock-card"><p>INVENTORY</p><h3>Low stock alerts</h3><p>No low-stock products.</p></div></section>
 <section className="recent"><div className="card-heading"><div><p>ORDERS</p><h3>Recent orders</h3></div><button onClick={()=>setSide("Orders")}>View all</button></div><OrderTable orders={orders.slice(0,4)} onStatus={(i,v)=>setOrders(old=>old.map((o,n)=>n===i?[o[0],o[1],o[2],v,o[4]]:o))}/></section></>;

 return <div className="admin">
  <aside><a className="wordmark" href="/">DREAMDRAPE<span>PK</span></a><nav>{nav.map(([Icon,label])=>{const I=Icon as typeof LayoutDashboard;return <button className={side===label?"active":""} onClick={()=>setSide(label)} key={label}><I size={18}/>{label}</button>})}</nav><small>Admin workspace</small></aside>
  <main><header><div><p>MONDAY, 18 DECEMBER</p><h1>{side}</h1></div><div><div className="admin-search"><Search size={16}/><input placeholder="Search"/></div><button className="bell"><Bell size={19}/></button><div className="avatar">DA</div></div></header>
  {side==="Overview"&&overview}
  {side==="Products"&&<ProductManager/>}
  {side==="Orders"&&<section className="recent"><div className="card-heading"><div><p>ORDER MANAGEMENT</p><h3>All orders</h3></div><button onClick={()=>downloadCSV(orders)}>Export CSV</button></div><OrderTable orders={orders} onStatus={(i,v)=>setOrders(old=>old.map((o,n)=>n===i?[o[0],o[1],o[2],v,o[4]]:o))}/></section>}
  {side==="Customers"&&<section className="management"><h2>Customers</h2><p>No customer data yet.</p></section>}
  {side==="Coupons"&&<section className="management"><div className="management-head"><h2>Discount coupons</h2><button onClick={()=>setCoupons(c=>[["NEWCODE","10%","31 Mar 2027","Active"],...c])}>+ Add coupon</button></div><table><thead><tr><th>Code</th><th>Discount</th><th>Expiry</th><th>Status</th></tr></thead><tbody>{coupons.map((c,i)=><tr key={i}>{c.map(v=><td key={v}>{v}</td>)}</tr>)}</tbody></table></section>}
  {side==="Settings"&&<section className="settings-form"><h2>Website settings</h2><label>Contact email<input defaultValue="dreamdrape779@gmail.com"/></label><label>WhatsApp number<input defaultValue="+92 300 0000000"/></label><label>Instagram URL<input defaultValue="https://instagram.com/dreamdrape.pk"/></label><div className="form-row"><label>Delivery charges<input defaultValue="250"/></label><label>Free shipping threshold<input defaultValue="7500"/></label></div><button>Save settings</button></section>}
  </main>
 </div>
}

function downloadCSV(rows:string[][]){
 const csv=rows.map(r=>r.map(v=>`"${v}"`).join(",")).join("\n");
 const url=URL.createObjectURL(new Blob([csv],{type:"text/csv"})); const a=document.createElement("a");a.href=url;a.download="dreamdrape-orders.csv";a.click();URL.revokeObjectURL(url);
}

function OrderTable({orders,onStatus}:{orders:string[][];onStatus:(i:number,status:string)=>void}){
 return <table><thead><tr><th>Order</th><th>Customer</th><th>Total</th><th>Status</th><th>Date</th></tr></thead><tbody>{orders.map((o,i)=><tr key={o[0]}>{o.map((v,n)=>n===3?<td key={n}><select value={v} onChange={e=>onStatus(i,e.target.value)} className={"status-select "+v.toLowerCase()}>{["Pending","Confirmed","Processing","Shipped","Delivered","Cancelled"].map(s=><option key={s}>{s}</option>)}</select></td>:<td key={n}>{v}</td>)}</tr>)}</tbody></table>
}

type AdminProduct={id:string;name:string;category:string;price:number;stock:number;visible:boolean};

function ProductManager(){
 const [products,setProducts]=useState<AdminProduct[]>([]);
 const [loading,setLoading]=useState(true);
 const [editing,setEditing]=useState<AdminProduct|null>(null);
 const [creating,setCreating]=useState(false);
 const empty={id:"",name:"",category:"Clothing",price:0,stock:0,visible:true};

 async function load(){setLoading(true);const response=await fetch("/api/products?admin=1");setProducts(await response.json());setLoading(false)}
 useEffect(()=>{load()},[]);

 async function save(product:AdminProduct){
  const isNew=!product.id;
  const response=await fetch(isNew?"/api/products":`/api/products/${product.id}`,{method:isNew?"POST":"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify(product)});
  if(!response.ok){alert("Unable to save product");return}
  setEditing(null);setCreating(false);await load();
 }
 async function remove(id:string){if(!confirm("Delete this product?"))return;await fetch(`/api/products/${id}`,{method:"DELETE"});await load()}

 return <section className="management">
  <div className="management-head"><h2>Product catalogue</h2><button onClick={()=>{setEditing(empty);setCreating(true)}}>+ Add product</button></div>
  {(creating||editing)&&<ProductForm product={editing||empty} isNew={creating} onSave={save} onCancel={()=>{setEditing(null);setCreating(false)}}/>}
  {loading?<p>Loading products...</p>:<table><thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Visible</th><th></th></tr></thead><tbody>{products.map(p=><tr key={p.id}><td>{p.name}</td><td>{p.category}</td><td>Rs. {p.price.toLocaleString("en-PK")}</td><td>{p.stock}</td><td>{p.visible?"Yes":"No"}</td><td className="product-actions"><button onClick={()=>{setCreating(false);setEditing(p)}}>Edit</button><button className="delete" onClick={()=>remove(p.id)}>Delete</button></td></tr>)}</tbody></table>}
 </section>
}

function ProductForm({product,isNew,onSave,onCancel}:{product:AdminProduct;isNew:boolean;onSave:(p:AdminProduct)=>void;onCancel:()=>void}){
 const [draft,setDraft]=useState(product);
 return <div className="product-form"><h3>{isNew?"Add product":"Edit product"}</h3><div className="product-form-grid"><label>Name<input value={draft.name} onChange={e=>setDraft({...draft,name:e.target.value})}/></label><label>Category<select value={draft.category} onChange={e=>setDraft({...draft,category:e.target.value})}><option>Clothing</option><option>Bags</option><option>Accessories</option></select></label><label>Price<input type="number" value={draft.price} onChange={e=>setDraft({...draft,price:Number(e.target.value)})}/></label><label>Stock<input type="number" value={draft.stock} onChange={e=>setDraft({...draft,stock:Number(e.target.value)})}/></label></div><label className="visible-check"><input type="checkbox" checked={draft.visible} onChange={e=>setDraft({...draft,visible:e.target.checked})}/> Visible on website</label><div className="product-form-actions"><button onClick={onCancel}>Cancel</button><button className="save" onClick={()=>onSave(draft)} disabled={!draft.name.trim()}>Save product</button></div></div>
}

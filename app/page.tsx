"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, ShoppingBag, Menu, Heart, ArrowRight, Camera, MessageCircle } from "lucide-react";

type StoreProduct={id:string;name:string;regular_price:number;sale_price:number|null;image_url:string|null;category_id:string|null};

function money(value: number) {
  return `Rs. ${value.toLocaleString("en-PK")}`;
}

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [products,setProducts]=useState<StoreProduct[]>([]);
  useEffect(()=>{fetch("/api/supabase-products",{cache:"no-store"}).then(r=>r.json()).then(rows=>{if(Array.isArray(rows))setProducts(rows)}).catch(()=>setProducts([]))},[]);
  const featured = useMemo(() => products, [products]);

  const addToCart = (product: StoreProduct) => {
    const cart=JSON.parse(localStorage.getItem("dreamdrape_cart")||"[]") as Array<{id:string;name:string;price:number;image:string;qty:number}>;
    const existing=cart.find(item=>item.id===product.id);
    if(existing) existing.qty+=1;
    else cart.push({id:product.id,name:product.name,price:Number(product.sale_price||product.regular_price),image:product.image_url||"",qty:1});
    localStorage.setItem("dreamdrape_cart",JSON.stringify(cart));
    setCartCount((count) => count + 1);
  };

  return (
    <main>
      <div className="announcement">Complimentary delivery on orders over Rs. 7,500</div>
      <header className="nav">
        <button className="icon-button mobile-only" aria-label="Open menu" onClick={() => setMenuOpen(!menuOpen)}><Menu size={20}/></button>
        <a className="wordmark" href="/">DREAMDRAPE<span>PK</span></a>
        <nav className={menuOpen ? "nav-links open" : "nav-links"}>
          <a href="/shop">New In</a><a href="/shop">Clothing</a><a href="/shop">Bags</a><a href="/shop">Accessories</a><a href="#story">Our Story</a>
        </nav>
        <div className="nav-actions">
          <button aria-label="Search"><Search size={20}/></button>
          <a href="/cart" aria-label="Cart" className="bag"><ShoppingBag size={20}/>{cartCount > 0 && <b>{cartCount}</b>}</a>
        </div>
      </header>

      <section className="hero">
        <div className="hero-image" />
        <div className="hero-content">
          <p>THE FESTIVE EDIT · 2026</p>
          <h1>Quiet elegance,<br/><i>beautifully draped.</i></h1>
          <a href="/shop" className="primary-button">Explore the collection <ArrowRight size={16}/></a>
        </div>
      </section>

      <section className="category-strip">
        {[
          ["Clothing", "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=700&q=85"],
          ["Bags", "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=700&q=85"],
          ["Accessories", "https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=700&q=85"],
        ].map(([name, image]) => (
          <a className="category-card" href="/shop" key={name}>
            <img src={image} alt={name}/>
            <div><span>{name}</span><small>Explore <ArrowRight size={13}/></small></div>
          </a>
        ))}
      </section>

      <section className="products-section">
        <div className="section-heading"><div><p>CURATED FOR YOU</p><h2>New Arrivals</h2></div><a href="/shop">View all <ArrowRight size={15}/></a></div>
        <div className="product-grid">
          {featured.map((product) => (
            <article className="product-card" key={product.id}>
              <div className="product-image">
                {product.image_url?<img src={product.image_url} alt={product.name}/>:<div className="no-image">No image</div>}
                <span>New</span>
                <button className="heart" aria-label="Add to wishlist"><Heart size={18}/></button>
                <button className="quick-add" onClick={() => addToCart(product)}>Quick add</button>
              </div>
              <div className="product-info"><p>Featured</p><h3><a href={`/product/${product.id}`}>{product.name}</a></h3><div><strong>{money(Number(product.sale_price||product.regular_price))}</strong>{product.sale_price&&<del>{money(product.regular_price)}</del>}</div></div>
            </article>
          ))}
        </div>
      </section>

      <section className="editorial" id="story">
        <div className="editorial-image" />
        <div className="editorial-copy"><p>THE DREAMDRAPE WORLD</p><h2>Made for moments<br/>that become memories.</h2><div>Thoughtfully curated pieces that celebrate the softness, strength and individuality of every woman.</div><a href="/about">Discover our story <ArrowRight size={15}/></a></div>
      </section>

      <section className="testimonials">
        <p>PRODUCT REVIEWS · DEMO CONTENT</p>
        <blockquote>★★★★★ “Beautiful quality, thoughtful packaging and effortlessly elegant.”</blockquote>
        <strong>— Demo customer · Sample review</strong>
      </section>

      <section className="newsletter">
        <div><p>JOIN THE INNER CIRCLE</p><h2>Stories, launches & little luxuries.</h2></div>
        <form onSubmit={(e) => { e.preventDefault(); setSubscribed(true); }}>
          <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email address"/>
          <button>{subscribed ? "Welcome!" : "Subscribe"}</button>
        </form>
      </section>

      <footer>
        <div className="footer-brand"><a className="wordmark" href="/">DREAMDRAPE<span>PK</span></a><p>Modern essentials for women with stories to tell.</p><div className="socials"><a href="https://instagram.com/dreamdrape.pk" aria-label="Instagram"><Camera size={18}/></a><a href="https://wa.me/923000000000" aria-label="WhatsApp"><MessageCircle size={18}/></a></div></div>
        <div><h4>Explore</h4><a href="/shop">New Arrivals</a><a href="/shop">Clothing</a><a href="/shop">Bags</a><a href="/shop">Accessories</a></div>
        <div><h4>Customer Care</h4><a href="/track">Track your order</a><a href="/contact">Contact us</a><a href="/returns">Returns & exchanges</a><a href="/privacy">Privacy policy</a></div>
        <div><h4>Contact</h4><a href="mailto:dreamdrape779@gmail.com">dreamdrape779@gmail.com</a><p>Pakistan · Nationwide delivery</p></div>
        <div className="copyright">© 2026 DreamDrape.pk. All rights reserved.</div>
      </footer>
    </main>
  );
}

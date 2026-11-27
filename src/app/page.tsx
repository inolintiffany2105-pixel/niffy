const categories = [
  { name: "Tops", image: "/images/linen-shirt.png", alt: "Ivory linen shirt" },
  { name: "Bottoms", image: "/images/tailored-trousers.png", alt: "Sand tailored trousers" },
  { name: "Shoes", image: "/images/everyday-sneakers.png", alt: "Everyday white sneakers" },
  { name: "Accessories", image: "/images/leather-tote.png", alt: "Espresso leather tote" },
];

const products = [
  { name: "The Everyday Linen Shirt", category: "TOPS", detail: "Ivory · 3 colors", price: "$68", image: "/images/linen-shirt.png", alt: "The Everyday Linen Shirt in ivory", flag: "NEW" },
  { name: "The Tailored Wide Leg", category: "BOTTOMS", detail: "Sand · 2 colors", price: "$89", image: "/images/tailored-trousers.png", alt: "The Tailored Wide Leg trousers in sand", flag: "LOW STOCK" },
  { name: "The Essential Rib Tank", category: "TOPS", detail: "Cocoa · 4 colors", price: "$38", image: "/images/ribbed-tank.png", alt: "The Essential Rib Tank in cocoa", flag: "THREADMIX" },
  { name: "The Soft Knit Cardigan", category: "TOPS", detail: "Clay · 3 colors", price: "$92", image: "/images/soft-cardigan.png", alt: "The Soft Knit Cardigan in clay", flag: "THREADMIX" },
];

function Arrow() {
  return <span aria-hidden="true">↗</span>;
}

function Header() {
  return (
    <header className="site-header">
      <a className="wordmark" href="#top" aria-label="ThreadMix home">ThreadMix</a>
      <nav className="main-nav" aria-label="Main navigation">
        <a href="/#new-arrivals">New arrivals</a>
        <a href="/shop">Shop</a>
        <a href="/outfit-builder">Build an Outfit</a>
        <a href="#edit">The Edit</a>
      </nav>
      <nav className="utility-nav" aria-label="Your account">
        <a href="/shop">Search</a>
        <a href="/account">Account</a>
        <a href="/cart">Bag (4)</a>
      </nav>
      <button className="menu-button" aria-label="Open menu"><span /><span /></button>
    </header>
  );
}

function ProductCard({ product }: { product: (typeof products)[number] }) {
  return (
    <a className="product-card" href="/product">
      <div className="product-photo"><img src={product.image} alt={product.alt} /></div>
      <div className="product-meta"><span>{product.category}</span><span className={product.flag === "LOW STOCK" ? "low-stock" : ""}>{product.flag}</span></div>
      <h3>{product.name}</h3>
      <p className="product-detail">{product.detail}</p>
      <p className="product-price">{product.price}</p>
    </a>
  );
}

export default function Home() {
  return (
    <main id="top" className="min-h-screen bg-[#f9f6f1] text-[#24231f]">
      <Header />
      <section className="hero" id="edit">
        <div className="hero-copy">
          <p className="eyebrow terracotta">LESS GUESSWORK. MORE YOU.</p>
          <h1>Good pieces.<br />Great together.</h1>
          <p className="hero-description">A wardrobe that works, your way. Mix considered essentials into outfits that feel entirely like you.</p>
          <div className="hero-actions">
            <a className="button button-primary" href="/outfit-builder">Build an Outfit <span>→</span></a>
            <a className="button button-secondary" href="#categories">Explore the collection</a>
          </div>
          <p className="hero-caption">01 / THE EVERYDAY EDIT</p>
        </div>
        <div className="hero-image"><img src="/images/hero.png" alt="Two friends styling easy neutral ThreadMix wardrobe pieces" /></div>
      </section>

      <section className="collection section-wrap" id="categories">
        <div className="section-heading">
          <h2>Start with a good piece.</h2>
          <a className="eyebrow terracotta" href="#new-arrivals">SHOP BY CATEGORY <Arrow /></a>
        </div>
        <div className="category-grid">
          {categories.map((category) => (
            <a className="category-card" href="/shop" key={category.name}>
              <div className="category-photo"><img src={category.image} alt={category.alt} /></div>
              <div className="category-title"><span>{category.name}</span><Arrow /></div>
            </a>
          ))}
        </div>
        <div className="arrivals" id="new-arrivals">
          <div className="section-heading">
            <h2>New in. Already essential.</h2>
            <a href="#new-arrivals" className="text-link">View all new arrivals <span>→</span></a>
          </div>
          <div className="product-grid">
            {products.map((product) => <ProductCard product={product} key={product.name} />)}
          </div>
        </div>
      </section>

      <section className="bundles" id="bundles">
        <div className="section-heading bundle-heading">
          <h2>Better together.</h2>
          <p className="eyebrow terracotta">COMPLETE THE LOOK. SAVE 10%.</p>
        </div>
        <div className="bundle-grid">
          <article className="weekend-bundle">
            <div className="weekend-photo"><img src="/images/weekend-look.png" alt="Relaxed weekend look styled with a linen shirt and tailored trousers" /></div>
            <div className="weekend-copy">
              <p className="eyebrow terracotta">THE MOST-LOVED MIX</p>
              <h3>The weekend<br />uniform.</h3>
              <p className="bundle-description">Linen shirt, wide-leg trousers, leather sneakers, and your everywhere tote.</p>
              <p className="bundle-price">4 pieces <span>$352.80</span> / Save $39.20</p>
              <a className="button button-primary" href="/cart">Shop this outfit <span>→</span></a>
            </div>
          </article>
          <a className="city-bundle" href="#new-arrivals">
            <div className="city-photos">
              <img src="/images/soft-cardigan.png" alt="Clay cardigan" />
              <img src="/images/tailored-trousers.png" alt="Sand trousers" />
            </div>
            <h3>City layers</h3>
            <p>Cardigan + trousers + sneakers · 3 pieces</p>
            <p className="bundle-price">$261.90 <span>/</span> Save $29.10</p>
            <span className="text-link terracotta">Make it yours <span>→</span></span>
          </a>
        </div>
        <div className="brand-promise">
          <h3>Fewer pieces. More possibilities.</h3>
          <p>Thoughtful fabrics <span>Easy 30-day returns</span> <span>Free delivery over $150</span></p>
        </div>
      </section>

      <footer className="site-footer" id="footer">
        <div className="footer-main">
          <a className="wordmark" href="#top">ThreadMix</a>
          <p>Considered pieces. Endless possibilities.</p>
          <nav aria-label="Footer links"><a href="#footer">Shipping &amp; returns</a><a href="#footer">Contact</a><a href="#footer">Instagram</a></nav>
        </div>
        <div className="footer-legal"><span>© 2026 ThreadMix&nbsp; · &nbsp;Wear it your way.</span><nav><a href="#footer">Privacy</a><a href="#footer">Terms</a></nav></div>
      </footer>
    </main>
  );
}

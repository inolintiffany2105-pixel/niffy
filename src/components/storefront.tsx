import type { ReactNode } from "react";

export const items = [
  { name: "The Everyday Linen Shirt", category: "TOPS", detail: "Ivory · 3 colors", price: "$68", image: "/images/linen-shirt.png", alt: "Ivory linen shirt", flag: "NEW" },
  { name: "The Tailored Wide Leg", category: "BOTTOMS", detail: "Sand · 2 colors", price: "$89", image: "/images/tailored-trousers.png", alt: "Sand tailored trousers", flag: "LOW STOCK" },
  { name: "The Everyday Sneaker", category: "SHOES", detail: "Chalk · 2 colors", price: "$110", image: "/images/everyday-sneakers.png", alt: "White everyday sneakers", flag: "THREADMIX" },
  { name: "The City Leather Tote", category: "ACCESSORIES", detail: "Espresso · 1 color", price: "$125", image: "/images/leather-tote.png", alt: "Espresso leather tote", flag: "THREADMIX" },
  { name: "The Essential Rib Tank", category: "TOPS", detail: "Cocoa · 4 colors", price: "$38", image: "/images/ribbed-tank.png", alt: "Cocoa ribbed tank", flag: "THREADMIX" },
  { name: "The Soft Knit Cardigan", category: "TOPS", detail: "Clay · 3 colors", price: "$92", image: "/images/soft-cardigan.png", alt: "Clay knit cardigan", flag: "THREADMIX" },
];

export type StoreItem = (typeof items)[number] & { id?: string; slug?: string };

export function Header() {
  return <header className="site-header"><a className="wordmark" href="/">ThreadMix</a><nav className="main-nav" aria-label="Main navigation"><a href="/#new-arrivals">New arrivals</a><a href="/shop">Shop</a><a href="/outfit-builder">Build an Outfit</a><a href="/#edit">The Edit</a></nav><nav className="utility-nav" aria-label="Account and bag"><a href="/shop">Search</a><a href="/account">Account</a><a href="/cart">Bag (4)</a></nav><button className="menu-button" aria-label="Open menu"><span/><span/></button></header>;
}

export function Footer() {
  return <footer className="site-footer"><div className="footer-main"><a className="wordmark" href="/">ThreadMix</a><p>Considered pieces. Endless possibilities.</p><nav><a href="/cart">Shipping &amp; returns</a><a href="/account">Contact</a><a href="/#footer">Instagram</a></nav></div><div className="footer-legal"><span>© 2026 ThreadMix · Wear it your way.</span><nav><a href="/#footer">Privacy</a><a href="/#footer">Terms</a></nav></div></footer>;
}

export function Shell({ children }: { children: ReactNode }) {
  return <><Header/>{children}<Footer/></>;
}

export function ProductCard({ item }: { item: StoreItem }) {
  const slug = item.slug ?? item.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  return <a className="product-card" href={`/product?slug=${encodeURIComponent(slug)}`}><div className="product-photo"><img src={item.image} alt={item.alt}/></div><div className="product-meta"><span>{item.category}</span><span className={item.flag === "LOW STOCK" ? "low-stock" : ""}>{item.flag}</span></div><h3>{item.name}</h3><p className="product-detail">{item.detail}</p><p className="product-price">{item.price}</p></a>;
}

export function Eyebrow({ children }: { children: ReactNode }) { return <p className="eyebrow terracotta">{children}</p>; }

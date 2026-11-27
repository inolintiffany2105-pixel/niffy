import { redirect } from "next/navigation";
import { Shell, items } from "@/components/storefront";
import { getAdminDashboardData } from "@/lib/store-data";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import type { OrderRow, ProductRow } from "@/lib/supabase/database.types";
import { createProduct, updateInventory } from "./actions";

export const dynamic = "force-dynamic";

const demoOrders = [
  { id: "TM10482", customer_name: "Alex Morgan", created_at: "2026-11-27", total_amount: 352.8, status: "preparing" },
  { id: "TM10401", customer_name: "Julia Chen", created_at: "2026-11-25", total_amount: 212.4, status: "shipped" },
  { id: "TM10386", customer_name: "Sofia Patel", created_at: "2026-11-23", total_amount: 168, status: "delivered" },
  { id: "TM10344", customer_name: "Sam Rivera", created_at: "2026-11-21", total_amount: 98, status: "delivered" },
];

const money = (amount: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 }).format(amount);

export default async function StudioPage() {
  let products: ProductRow[] | null = null;
  let orders: OrderRow[] | typeof demoOrders = demoOrders;
  let metrics = { revenue: 24860, orderCount: 186, averageOrder: 133.66, bundles: 64 };
  let lowStock = items.filter((_, i) => [1, 3].includes(i)).map((item) => ({ name: item.name, inventory_count: 3 }));

  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const { data: claimsData } = await supabase.auth.getClaims();
    const userId = claimsData?.claims?.sub;
    if (!userId) redirect("/login?next=%2Fstudio");

    const { data: profile } = await supabase.from("profiles").select("role").eq("id", userId).maybeSingle();
    if (profile?.role !== "admin") redirect("/account?access=denied");

    const dashboard = await getAdminDashboardData();
    products = dashboard.products;
    orders = dashboard.orders;
    metrics = dashboard.metrics;
    lowStock = dashboard.lowStock;
  }

  const metricCards = [
    ["NET SALES", money(metrics.revenue), "All recorded orders"],
    ["ORDERS", String(metrics.orderCount), "All order statuses"],
    ["AVERAGE ORDER", money(metrics.averageOrder), "Based on recorded orders"],
    ["OUTFIT BUNDLES", String(metrics.bundles), "Orders with a discount"],
  ];
  const inventoryRows = products ?? items.map((item, i) => ({
    id: item.name,
    name: item.name,
    sku: `TM-${101 + i}`,
    color_variants: [item.detail.split(" · ")[0]],
    price: Number(item.price.replace("$", "")),
    inventory_count: [42, 2, 18, 6, 36, 9][i],
    is_active: true,
  }));

  return <Shell><main className="studio-page"><div className="studio-top"><span className="wordmark">ThreadMix / Studio</span><nav><a href="/shop">Search products, orders...</a><a href="/shop">View store ↗</a><a href="/studio">Store manager</a></nav></div><div className="studio-heading"><div><p className="eyebrow terracotta">STORE OVERVIEW</p><h1>A good day, in the making.</h1></div><div><button>All recorded dates</button><a className="button button-primary" href="#add-product">+ Add product</a></div></div><nav className="studio-tabs">{["Overview","Products","Inventory","Bundles","Orders","Customers","Settings"].map((tab,i)=><a className={i===0?"active":""} href="#overview" key={tab}>{tab}</a>)}</nav><section className="metric-grid" id="overview">{metricCards.map(([label,value,caption])=><article key={label}><span>{label}</span><strong>{value}</strong><small>{caption}</small></article>)}</section><div className="studio-panels"><section className="sales-panel"><div className="section-heading"><h2>Sales overview</h2><span>TOTAL {money(metrics.revenue)}</span></div><div className="sales-bars">{["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map((day,i)=><div key={day}><i style={{height:`${32 + ((i * 17 + 19) % 40)}%`}}/><small>{i===6?money(metrics.revenue):"—"}</small><span>{day}</span></div>)}</div></section><section className="stock-panel"><h2>Keep the good pieces in stock.</h2><p>{lowStock.length} products need attention</p>{lowStock.slice(0,4).map((product)=> <div key={product.name}><span>{product.name}</span><b>{product.inventory_count} left</b></div>)}<a href="#inventory">Review inventory →</a></section></div><section className="inventory" id="inventory"><div className="section-heading"><h2>Products &amp; inventory</h2><a className="button button-primary" href="#add-product">+ Add product</a></div>{products !== null && <details className="studio-add-product" id="add-product"><summary>Add a catalog product</summary><form action={createProduct}><label>Product name<input name="name" required/></label><label>SKU<input name="sku" required/></label><label>Category<input name="category" required/></label><label>Price<input name="price" type="number" step="0.01" min="0.01" required/></label><label>Inventory<input name="inventoryCount" type="number" min="0" defaultValue="0" required/></label><button className="button button-primary">Save product</button></form></details>}<div className="inventory-table"><div className="inventory-row table-head"><b>PRODUCT / SKU</b><b>VARIANT</b><b>PRICE</b><b>AVAILABLE</b><b>STATUS</b><b>ACTIONS</b></div>{inventoryRows.map((product)=>{const low=product.inventory_count<=5;return <div className="inventory-row" key={product.id}><span>{product.name} · {product.sku}</span><span>{product.color_variants?.[0] ?? "Standard"}</span><span>{money(Number(product.price))}</span><span>{product.inventory_count} units</span><span className={low?"low-stock":""}>{low?"Low stock":product.is_active?"In stock":"Archived"}</span>{products !== null?<form action={updateInventory} className="inventory-edit"><input type="hidden" name="productId" value={product.id}/><input type="number" name="inventoryCount" min="0" defaultValue={product.inventory_count} aria-label={`Inventory count for ${product.name}`}/><button>Save</button></form>:<a href="/product">Edit product →</a>}</div>})}</div></section><div className="studio-panels studio-bottom"><section className="stock-panel"><h2>Bundle management</h2><p>The weekend uniform　4 pieces　10% off</p><p>City layers　3 pieces　10% off</p><a href="/outfit-builder">Manage bundles →</a></section><section className="stock-panel"><h2>The outfit rule</h2><p>10% off 3+ pieces in one outfit.</p><p>Applied automatically. Discount never stacks.</p><a href="/studio">Manage rules →</a></section></div><section className="inventory recent-orders"><div className="section-heading"><h2>Recent orders</h2><a href="/account">All orders →</a></div><div className="inventory-table"><div className="inventory-row table-head"><b>ORDER</b><b>CUSTOMER</b><b>DATE</b><b>TOTAL</b><b>FULFILLMENT</b><b>ACTION</b></div>{orders.slice(0,8).map((order)=> <div className="inventory-row" key={order.id}><span>#{order.id.slice(0,8).toUpperCase()}</span><span>{order.customer_name}</span><span>{new Date(order.created_at).toLocaleDateString("en-US",{month:"short",day:"2-digit",year:"numeric",timeZone:"UTC"})}</span><span>{money(Number(order.total_amount))}</span><span>{order.status}</span><a href="/account">View order →</a></div>)}</div></section></main></Shell>;
}

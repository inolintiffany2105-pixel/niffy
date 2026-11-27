import { items as demoItems, type StoreItem } from "@/components/storefront";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import type { ProductRow } from "@/lib/supabase/database.types";

function mapProduct(product: ProductRow): StoreItem {
  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    category: product.category.toUpperCase(),
    detail: `${product.color_variants[0] ?? "Available now"} · ${product.color_variants.length} colors`,
    price: new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(product.price),
    image: product.image_url,
    alt: product.alt_text,
    flag: product.inventory_count <= 5 ? "LOW STOCK" : "THREADMIX",
  };
}

export async function getStoreItems(): Promise<StoreItem[]> {
  if (!isSupabaseConfigured()) return demoItems;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("is_active", true)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Unable to load Supabase products:", error.message);
    return demoItems;
  }

  return data.length ? data.map(mapProduct) : demoItems;
}

export async function getStoreItemBySlug(slug?: string): Promise<StoreItem | null> {
  if (!isSupabaseConfigured()) {
    return demoItems.find((item) => item.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") === slug) ?? demoItems[0];
  }

  if (!slug) return (await getStoreItems())[0] ?? null;
  const supabase = await createClient();
  const { data, error } = await supabase.from("products").select("*").eq("slug", slug).eq("is_active", true).maybeSingle();
  if (error) {
    console.error("Unable to load Supabase product:", error.message);
    return null;
  }
  return data ? mapProduct(data) : null;
}

export async function getAdminDashboardData() {
  const supabase = await createClient();
  const [productsResult, ordersResult] = await Promise.all([
    supabase.from("products").select("*").order("created_at", { ascending: false }),
    supabase.from("orders").select("*").order("created_at", { ascending: false }).limit(100),
  ]);

  if (productsResult.error) throw new Error(productsResult.error.message);
  if (ordersResult.error) throw new Error(ordersResult.error.message);

  const products = productsResult.data;
  const orders = ordersResult.data;
  const revenue = orders.reduce((sum, order) => sum + Number(order.total_amount), 0);
  const averageOrder = orders.length ? revenue / orders.length : 0;
  const lowStock = products.filter((product) => product.inventory_count <= 5);

  return {
    products,
    orders,
    metrics: {
      revenue,
      orderCount: orders.length,
      averageOrder,
      bundles: orders.filter((order) => order.discount_amount > 0).length,
    },
    lowStock,
  };
}

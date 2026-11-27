"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

async function requireAdmin() {
  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;
  if (!userId) throw new Error("Sign in before managing the store.");
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", userId).maybeSingle();
  if (profile?.role !== "admin") throw new Error("Admin access is required.");
  return supabase;
}

export async function updateInventory(formData: FormData) {
  const productId = formData.get("productId")?.toString();
  const inventory = Number(formData.get("inventoryCount"));
  if (!productId || !Number.isInteger(inventory) || inventory < 0) throw new Error("Enter a valid inventory count.");

  const supabase = await requireAdmin();
  const { error } = await supabase.from("products").update({ inventory_count: inventory }).eq("id", productId);
  if (error) throw new Error(error.message);
  revalidatePath("/studio");
  revalidatePath("/shop");
}

export async function createProduct(formData: FormData) {
  const name = formData.get("name")?.toString().trim();
  const sku = formData.get("sku")?.toString().trim();
  const category = formData.get("category")?.toString().trim();
  const price = Number(formData.get("price"));
  const inventory = Number(formData.get("inventoryCount"));
  if (!name || !sku || !category || !Number.isFinite(price) || price <= 0 || !Number.isInteger(inventory) || inventory < 0) {
    throw new Error("Complete all product fields with a valid price and inventory count.");
  }

  const supabase = await requireAdmin();
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  const { error } = await supabase.from("products").insert({
    name,
    slug,
    sku,
    category,
    description: "",
    price,
    image_url: "/images/linen-shirt.png",
    alt_text: name,
    color_variants: ["Ivory"],
    inventory_count: inventory,
    is_active: true,
  });
  if (error) throw new Error(error.message);
  revalidatePath("/studio");
  revalidatePath("/shop");
}

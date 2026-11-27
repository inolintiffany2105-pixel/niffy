import { Shell } from "@/components/storefront";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const money = (value: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2 }).format(value);

export default async function AccountPage() {
  const connected = isSupabaseConfigured();
  let name = "Alex";
  let signedIn = false;
  let orders: { id: string; created_at: string; total_amount: number; status: string }[] = [
    { id: "TM10482", created_at: "2026-11-27", total_amount: 352.8, status: "preparing" },
    { id: "TM10386", created_at: "2026-10-18", total_amount: 212.4, status: "delivered" },
    { id: "TM10211", created_at: "2026-09-06", total_amount: 168, status: "delivered" },
  ];

  if (connected) {
    const supabase = await createClient();
    const { data: claimsData } = await supabase.auth.getClaims();
    const userId = claimsData?.claims?.sub;
    signedIn = Boolean(userId);
    orders = [];
    if (userId) {
      const [profileResult, ordersResult] = await Promise.all([
        supabase.from("profiles").select("full_name").eq("id", userId).maybeSingle(),
        supabase.from("orders").select("id,created_at,total_amount,status").eq("user_id", userId).order("created_at", { ascending: false }).limit(10),
      ]);
      if (profileResult.data?.full_name) name = profileResult.data.full_name.split(" ")[0];
      if (ordersResult.error) console.error("Unable to load customer orders:", ordersResult.error.message);
      else orders = ordersResult.data.map((order) => ({ ...order, total_amount: Number(order.total_amount) }));
    }
  }

  return <Shell><main className="account-page"><p className="eyebrow terracotta">YOUR PERSONAL EDIT</p><h1>{signedIn?`Welcome back, ${name}.`:connected?"Your ThreadMix account.":"Welcome back, Alex."}</h1><p>Good pieces, saved looks, and everything on its way to you.</p>{connected&&!signedIn&&<a className="button button-primary account-signin" href="/login?next=%2Faccount">Sign in to see your account</a>}<div className="account-layout"><nav className="account-nav"><a className="active" href="#overview">Overview</a><a href="#orders">My orders</a><a href="#saved">Saved outfits</a><a href="#profile">Profile &amp; addresses</a><a href="/login?next=%2Faccount">Sign in</a></nav><section className="account-main" id="overview"><div className="account-cards"><article><h2>Your profile</h2><p>{signedIn?name:"Alex Morgan"}</p><small>{signedIn?("Signed in with Supabase Auth"):"Sign in to view your profile"}</small><a href="/login?next=%2Faccount">{signedIn?"Manage sign-in →":"Sign in →"}</a></article><article><h2>Default address</h2><p>Manage your delivery address after signing in.</p><a href="/login?next=%2Faccount">Manage addresses →</a></article></div><div className="section-heading account-orders-head" id="orders"><h2>Your orders</h2><a href="#orders">View all orders →</a></div><div className="orders-table">{orders.length?orders.map((order)=><div className="order-table-row" key={order.id}><b>#{order.id.slice(0,8).toUpperCase()}</b><span>{new Date(order.created_at).toLocaleDateString("en-US",{month:"short",day:"2-digit",year:"numeric",timeZone:"UTC"})}</span><span>{money(order.total_amount)}</span><em className={order.status==="delivered"?"delivered":""}>{order.status}</em><a href="/order-confirmed">View order →</a></div>):<p className="account-empty">{connected?"Your order history will appear here.":"No orders yet."}</p>}</div></section></div><section className="saved-outfits" id="saved"><div className="section-heading"><h2>Saved for your next “what to wear?”</h2><span>2 OUTFITS</span></div><div className="saved-grid"><article><img src="/images/weekend-look.png" alt="Weekend uniform outfit"/><div><h3>The weekend uniform</h3><p>4 pieces · Saved Nov 27</p><b>$352.80</b><a className="button button-primary" href="/outfit-builder">Edit outfit →</a><a href="/outfit-builder">Add to bag　·　Remove</a></div></article><article><img src="/images/soft-cardigan.png" alt="City layers cardigan"/><div><h3>City layers</h3><p>3 pieces · Saved Nov 20</p><b>$261.90</b><a className="button button-primary" href="/outfit-builder">Edit outfit →</a><a href="/outfit-builder">Add to bag　·　Remove</a></div></article></div></section></main></Shell>;
}

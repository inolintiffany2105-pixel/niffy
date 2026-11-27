import { Shell } from "@/components/storefront";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { EmailSignInForm } from "@/components/email-sign-in-form";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const nextPath = next?.startsWith("/") && !next.startsWith("//") ? next : "/account";

  return <Shell><main className="login-page"><div className="login-card"><p className="eyebrow terracotta">YOUR PERSONAL EDIT</p><h1>Welcome back.</h1><p>Sign in with a secure email link to see your saved looks and orders.</p>{isSupabaseConfigured() ? <EmailSignInForm nextPath={nextPath}/> : <div className="supabase-setup-note">Add your Supabase project URL and publishable key to <code>.env.local</code> to enable sign-in.</div>}<a href="/shop">Continue shopping →</a></div></main></Shell>;
}

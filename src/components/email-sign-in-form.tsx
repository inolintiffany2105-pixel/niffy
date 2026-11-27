"use client";

import { useState, useTransition, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";

export function EmailSignInForm({ nextPath }: { nextPath: string }) {
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = new FormData(event.currentTarget).get("email")?.toString().trim();
    if (!email) return;

    startTransition(async () => {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`,
        },
      });
      setMessage(error ? error.message : "Check your inbox for a secure sign-in link.");
    });
  }

  return <form className="login-form" onSubmit={submit}><label>Email address<input name="email" type="email" autoComplete="email" required placeholder="you@example.com"/></label><button className="button button-primary" disabled={pending}>{pending ? "Sending link…" : "Email me a sign-in link"}</button>{message && <p role="status">{message}</p>}</form>;
}

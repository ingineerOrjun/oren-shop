"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

/**
 * AdminLoginForm — exchanges the admin token for a session, then enters the
 * panel. Foundation gate (shared secret) until Better Auth RBAC (M3). A full
 * page reload after login ensures the server sees the new session cookie.
 */
export function AdminLoginForm() {
  const [token, setToken] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ token }),
      });
      const json = await res.json();
      if (!json.ok) {
        setError(json.error?.message ?? "Sign-in failed.");
        return;
      }
      window.location.href = "/admin/orders";
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <Field label="Admin token" error={error ?? undefined}>
        <Input
          type="password"
          value={token}
          onChange={(e) => setToken(e.target.value)}
          autoComplete="off"
          autoFocus
        />
      </Field>
      <Button type="submit" size="lg" loading={busy} disabled={!token.trim()}>
        Sign in
      </Button>
    </form>
  );
}

"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";

/** AdminLogout — ends the admin session and returns to the login page. */
export function AdminLogout() {
  const [busy, setBusy] = React.useState(false);
  return (
    <Button
      variant="outline"
      size="sm"
      loading={busy}
      onClick={async () => {
        setBusy(true);
        try {
          await fetch("/api/admin/logout", { method: "POST" });
        } finally {
          window.location.href = "/admin/login";
        }
      }}
    >
      Sign out
    </Button>
  );
}

/**
 * ResendProvider — transactional email via Resend. Transport only; the sender
 * address comes from env. Activated by the registry only when RESEND_API_KEY is
 * set. Failures return a typed result (never throw into the send pipeline).
 */

import { Resend } from "resend";

import { env } from "@/lib/env";

import type { EmailMessage, EmailProvider, EmailResult } from "../types";

const FROM = env.EMAIL_FROM ?? "Oren Shop <onboarding@resend.dev>";

export function createResendProvider(apiKey: string): EmailProvider {
  const client = new Resend(apiKey);
  return {
    id: "resend",
    async send(message: EmailMessage): Promise<EmailResult> {
      try {
        const { data, error } = await client.emails.send({
          from: FROM,
          to: message.to,
          subject: message.subject,
          html: message.html,
          text: message.text,
        });
        if (error) return { ok: false, provider: "resend", error: error.message };
        return { ok: true, provider: "resend", messageId: data?.id };
      } catch (err) {
        return { ok: false, provider: "resend", error: err instanceof Error ? err.message : "send failed" };
      }
    },
  };
}

/**
 * LogEmailProvider — the default when no real gateway is configured.
 *
 * Records each send to an in-memory buffer + a structured console line (no
 * network, no secrets). Mirrors the analytics-buffer pattern: a real, inspectable
 * no-op so the whole email pipeline (templating, dedup, recording) works and is
 * verifiable without a Resend key. Never used in production once a key is set.
 */

import type { EmailMessage, EmailProvider, EmailResult } from "../types";

/** Recent sends, newest last — for dev inspection + tests. Capped. */
export const sentEmailLog: (EmailMessage & { at: number })[] = [];
const MAX_LOG = 100;
let counter = 0;

export const logEmailProvider: EmailProvider = {
  id: "log",
  async send(message: EmailMessage): Promise<EmailResult> {
    counter += 1;
    const messageId = `log_${counter}`;
    sentEmailLog.push({ ...message, at: counter });
    if (sentEmailLog.length > MAX_LOG) sentEmailLog.shift();
    // Structured, non-sensitive log line.
    console.info(`[email:log] → ${message.to} · "${message.subject}" (${message.html.length} bytes)`);
    return { ok: true, provider: "log", messageId };
  },
};

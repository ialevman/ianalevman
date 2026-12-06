import { deliverForm } from "@/lib/forms";

/**
 * Site forms reach the artist's inbox through her own Google Apps Script (see lib/forms.ts).
 * Every subject starts with "[ianalevman.com]" so a daily digest can find these emails.
 */
export const INBOX = "info@noit.ee";

export type FormKind = "Collectors' list" | "Artwork enquiry" | "Purchase request" | "Contact";

export type SendResult = "sent" | "mailto" | false;

/**
 * Collectors' list goes straight into a Google Form (responses land in a Google Sheet the artist owns).
 * Google Forms doesn't allow CORS, so the request is fire-and-forget ("no-cors"); a network failure still throws.
 */
const COLLECTORS_FORM = "https://docs.google.com/forms/d/e/1FAIpQLSd_-kswtZsOy2CYmYnAOcih4_Z-xjf0gRpRffV_6cWGxfUX1g/formResponse";
const COLLECTORS_EMAIL_FIELD = "entry.810651354";

export async function joinCollectorsList(email: string): Promise<boolean> {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 12000);
  try {
    await fetch(COLLECTORS_FORM, {
      method: "POST", mode: "no-cors", signal: ctl.signal,
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ [COLLECTORS_EMAIL_FIELD]: email.trim() }).toString(),
    });
    return true;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

/** Opens the visitor's mail app with everything filled in; the subject keeps the "[ianalevman.com]" tag the inbox agent looks for. */
function openMail(subject: string, fields: Record<string, string>, page: string) {
  const body = Object.entries(fields).filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join("\n") + (page ? `\n\n${page}` : "");
  window.location.href = `mailto:${INBOX}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

/**
 * Sends the form to the artist's inbox in the background (her Apps Script emails info@noit.ee,
 * logs a row in the sheet and sends the visitor `autoresponse`). If that fails, the visitor's mail
 * app opens pre-filled instead, so nothing is lost.
 */
export async function sendForm(kind: FormKind, fields: Record<string, string>, autoresponse?: string): Promise<SendResult> {
  const who = fields['email'] ? ` — ${fields['email']}` : "";
  const subject = `[ianalevman.com] ${kind}${who}`;
  const page = typeof window !== "undefined" ? window.location.href : "";
  try {
    const res = await deliverForm({ data: { kind, subject, page, fields, ...(autoresponse ? { autoresponse } : {}) } });
    if (res.ok) return "sent";
  } catch { /* fall through to mail app */ }
  openMail(subject, fields, page);
  return "mailto";
}

export const MAIL_OPENED = "Your email app has opened with everything filled in — just press Send.";

export const SEND_FAILED = `Sorry, that didn't go through. Please write to ${INBOX}.`;

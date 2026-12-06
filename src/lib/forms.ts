import { createServerFn } from "@tanstack/react-start";

/**
 * Site forms go to the artist's own Google Apps Script ("Заявки с арт-сайта" sheet): it adds a row,
 * emails info@noit.ee and sends the visitor the automatic reply. The script address stays on the
 * server (it is defined inside the handler, which never reaches the browser); FORMS_SCRIPT_URL in the
 * environment overrides it.
 */

type FormPayload = { kind: string; subject: string; page: string; fields: Record<string, string>; autoresponse?: string };

const KINDS = ["Collectors' list", "Artwork enquiry", "Purchase request", "Contact"];
const clip = (v: unknown, n: number) => String(v ?? "").slice(0, n);

export const deliverForm = createServerFn({ method: "POST" })
  .validator((d: FormPayload): FormPayload => {
    const fields: Record<string, string> = {};
    for (const [k, v] of Object.entries(d.fields ?? {}).slice(0, 12)) fields[clip(k, 40)] = clip(v, 4000);
    if (!KINDS.includes(d.kind)) throw new Error("bad kind");
    if (fields["email"] && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields["email"])) throw new Error("bad email");
    return { kind: d.kind, subject: clip(d.subject, 200), page: clip(d.page, 300), fields, ...(d.autoresponse ? { autoresponse: clip(d.autoresponse, 2000) } : {}) };
  })
  .handler(async ({ data }) => {
    const env = (typeof process !== "undefined" ? process.env : {}) as Record<string, string | undefined>;
    const url = env["FORMS_SCRIPT_URL"] || "https://script.google.com/macros/s/AKfycbz2GV7PxPUYa18aYtLdihMr5OOZHB4Fs8ncTUlY0LpDQc-lJUH7QRDTdiAsXAWxYrpnBQ/exec";
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "content-type": "text/plain;charset=utf-8" },
        body: JSON.stringify(data),
        redirect: "follow",
        signal: AbortSignal.timeout(15000),
      });
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean };
      return { ok: res.ok && json.ok === true };
    } catch (error) {
      console.error("Form delivery failed", error);
      return { ok: false };
    }
  });

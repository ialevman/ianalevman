import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { checkoutEnabled } from "@/lib/checkout";
import { STRIPE_PUBLISHABLE_KEY } from "@/components/stripe-payment-form";

/** Service page: shows why card payment is or isn't available. Reveals no key values. */
export const Route = createFileRoute("/stripe-status")({
  head: () => ({ meta: [{ title: "Payment status" }, { name: "robots", content: "noindex" }] }),
  component: StripeStatus,
});

function StripeStatus() {
  const [server, setServer] = useState<"checking" | "yes" | "no" | "error">("checking");
  const [err, setErr] = useState("");
  useEffect(() => {
    checkoutEnabled()
      .then((r) => setServer(r.enabled ? "yes" : "no"))
      .catch((e) => { setServer("error"); setErr(String(e?.message ?? e)); });
  }, []);
  const pk = STRIPE_PUBLISHABLE_KEY;
  const pkMode = pk?.startsWith("pk_live_") ? "live" : pk?.startsWith("pk_test_") ? "test" : pk ? "unknown format" : "";
  const row = (label: string, ok: boolean | null, text: string) => (
    <li className="cv-row shipping-row"><span className="cv-what">{label}</span><span>{ok === null ? "…" : ok ? "✓ " : "✗ "}{text}</span></li>
  );
  return (
    <section className="mx-auto mt-12 max-w-3xl px-5 pb-16">
      <h1 className="page-title text-[40px]">Payment status</h1>
      <ul className="cv-rows mt-8">
        {row("Publishable key in this build", !!pk, pk ? `yes (${pkMode})` : "no — add VITE_STRIPE_PUBLISHABLE_KEY in Vercel, then Redeploy")}
        {row("Server part of the site", server === "checking" ? null : server !== "error", server === "error" ? `not working: ${err}` : server === "checking" ? "checking" : "working")}
        {row("Secret key on the server", server === "checking" ? null : server === "yes", server === "yes" ? "yes" : server === "no" ? "no — add STRIPE_SECRET_KEY in Vercel, then Redeploy" : server === "error" ? "can't tell (server part not working)" : "checking")}
      </ul>
      <p className="mt-8 text-base opacity-80">
        {pk && server === "yes" ? "Everything is in place: the Buy now button should appear in the Acquire panel." : "Buy now appears once all three lines are ✓."}
      </p>
    </section>
  );
}

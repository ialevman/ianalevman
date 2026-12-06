import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetTrigger } from "@/components/ui/sheet";
import type { Work } from "@/data/works";
import { Button } from "@/components/ui/button";
import { sendForm, SEND_FAILED, MAIL_OPENED } from "@/lib/send-form";
import { checkoutEnabled, startCheckout, ZONES, type ShippingZone } from "@/lib/checkout";
const bottle = { url: "/media/acquire-whole-bottle.webp" };

/**
 * Side panel for a work. Works for sale show price, Buy and "Ask about this work";
 * works shown on request (video) open straight to the question form.
 */
export function AcquireSheet({ work }: { work: Work }) {
  const enquiry = !!work.onRequest;
  const [open, setOpen] = useState(false);
  const [asking, setAsking] = useState(enquiry);
  const [sending, setSending] = useState(false);
  // Card payment via Stripe, available once the Stripe key is set on the server.
  const [canPay, setCanPay] = useState(false);
  const [zone, setZone] = useState<ShippingZone | "WORLD" | "">("");
  const [paying, setPaying] = useState(false);
  useEffect(() => {
    if (!open || enquiry || work.paymentLink) return;
    checkoutEnabled().then((r) => setCanPay(r.enabled)).catch(() => setCanPay(false));
  }, [open, enquiry, work.paymentLink]);
  const pay = async () => {
    if (!zone || zone === "WORLD") return;
    setPaying(true);
    try {
      const r = await startCheckout({ data: { slug: work.slug, zone, origin: window.location.origin } });
      if (r.ok) { window.location.href = r.url; return; }
      toast("Payment couldn't start. Please try again, or ask about this work below.");
    } catch { toast("Payment couldn't start. Please try again, or ask about this work below."); }
    setPaying(false);
  };
  return (
    <Sheet open={open} onOpenChange={(o) => { setOpen(o); if (!o) setAsking(enquiry); }}>
      <SheetTrigger asChild>
        {enquiry ? (
          <Button variant="lettering" className="ui-button">Ask about this work</Button>
        ) : (
          <Button variant="lettering" className="acquire-bottle" aria-label="Acquire">
            <img src={bottle.url} width={2163} height={396} alt="" aria-hidden />
            <span>Acquire</span>
          </Button>
        )}
      </SheetTrigger>
      <SheetContent className="gallery-lettering w-full overflow-y-auto border-l border-[color:var(--ruling)] bg-background sm:max-w-md [&>button]:top-3 [&>button]:right-3 [&>button]:z-20 [&>button]:flex [&>button]:size-11 [&>button]:items-center [&>button]:justify-center [&>button]:opacity-100 [&>button]:shadow-none [&>button]:ring-0 [&>button]:outline-none [&>button]:focus:ring-0 [&>button]:focus:ring-offset-0 [&>button]:focus:outline-none [&>button]:focus-visible:outline-none [&>button>svg]:size-7">
        <SheetHeader>
          <SheetTitle className="page-title text-[32px]">{enquiry ? "Ask" : "Acquire"}</SheetTitle>
          <SheetDescription className="text-[15px] font-normal text-foreground">{work.title}, {work.year}</SheetDescription>
        </SheetHeader>
        <div className="relative z-10 mt-2 space-y-2 px-0 text-[15px]">
          {!enquiry && <p className="text-lg font-medium">{work.price}</p>}
          <p className="ui-control opacity-70">{[work.medium, work.size, work.duration].filter(Boolean).join(" · ")}</p>
          {!enquiry && <p className="text-sm font-normal text-muted-foreground">Free delivery within Estonia, insured shipping worldwide. Certificate of authenticity included. <Link to="/shipping" className="underline underline-offset-4">Shipping and documents</Link></p>}
        </div>
        {!enquiry && (
          <div className="relative z-10 mt-6 flex flex-col items-stretch gap-3">
            {work.paymentLink ? (
              <Button asChild variant="default" className="purchase-action purchase-primary"><a href={work.paymentLink} target="_blank" rel="noreferrer">Buy now</a></Button>
            ) : canPay ? (
              <fieldset className="flex flex-col gap-2">
                <legend className="ui-control mb-2 opacity-70">Deliver to</legend>
                {(Object.keys(ZONES) as ShippingZone[]).map((z) => (
                  <label key={z} className="flex cursor-pointer items-center gap-3 text-[15px]">
                    <input type="radio" name="zone" value={z} checked={zone === z} onChange={() => setZone(z)} className="size-4 accent-[color:var(--action-ink)]" />
                    <span>{ZONES[z].label}</span>
                    <span className="ml-auto opacity-70">{ZONES[z].amount ? `+ €${ZONES[z].amount}` : "free"}</span>
                  </label>
                ))}
                <label className="flex cursor-pointer items-center gap-3 text-[15px]">
                  <input type="radio" name="zone" value="WORLD" checked={zone === "WORLD"} onChange={() => { setZone("WORLD"); setAsking(true); }} className="size-4 accent-[color:var(--action-ink)]" />
                  <span>Outside the EU</span>
                  <span className="ml-auto opacity-70">quote by email</span>
                </label>
                {zone === "WORLD" ? (
                  <p className="text-sm text-muted-foreground">Write below and I'll send you the delivery cost to your country.</p>
                ) : (
                  <Button variant="default" onClick={pay} disabled={!zone || paying} className="purchase-action purchase-primary mt-2">
                    {paying ? "Opening payment…" : zone ? `Buy now · €${Number(work.price.replace(/[^\d]/g, "")) + ZONES[zone].amount}` : "Choose delivery to buy"}
                  </Button>
                )}
              </fieldset>
            ) : (
              <Button disabled variant="default" className="purchase-action purchase-primary" title="Payment link not set up yet">Buy now · coming soon</Button>
            )}
            <Button variant="secondary" onClick={() => setAsking((a) => !a)} aria-expanded={asking} className="purchase-action purchase-secondary">Ask about this work</Button>
          </div>
        )}
        {asking && (
          <form className="relative z-10 flex flex-col gap-4 py-4"
            onSubmit={async (e) => {
              e.preventDefault(); const f = new FormData(e.currentTarget); setSending(true);
              const ok = await sendForm("Artwork enquiry", { artwork: `${work.title} (${work.year})`, price: work.price || "on request", name: String(f.get("name") ?? ""), email: String(f.get("email") ?? ""), message: String(f.get("message") ?? "") });
              setSending(false);
              if (ok) { setOpen(false); setAsking(enquiry); toast(ok === "sent" ? "Thank you — I'll reply soon." : MAIL_OPENED); } else toast(SEND_FAILED);
            }}>
            {[["name", "Your name", "text"], ["email", "Email", "email"]].map(([n, l, t]) => (
              <label key={n} className="flex flex-col gap-1">
                <span className="ui-control opacity-70">{l}</span>
                <input required name={n} type={t} className="border-b border-[color:var(--ruling)] bg-transparent py-2 text-[15px] outline-none focus:border-[color:var(--action-ink)]" />
              </label>
            ))}
            <label className="flex flex-col gap-1">
              <span className="ui-control opacity-70">Question</span>
              <textarea name="message" rows={3} className="rounded-[3px] border border-[color:var(--ruling)] bg-transparent p-2 text-[15px] focus:outline-[color:var(--action-ink)]" />
            </label>
            <Button type="submit" variant="lettering" disabled={sending} className="ui-button self-start">{sending ? "Sending…" : "Send"}</Button>
          </form>
        )}
      </SheetContent>
    </Sheet>
  );
}

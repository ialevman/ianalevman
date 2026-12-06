import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { useCanGoBack, useRouter } from "@tanstack/react-router";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetTrigger } from "@/components/ui/sheet";
import type { Work } from "@/data/works";
import { Button } from "@/components/ui/button";
import { sendForm, SEND_FAILED, MAIL_OPENED } from "@/lib/send-form";
import { checkoutEnabled } from "@/lib/checkout";
import { StripePaymentForm, STRIPE_PUBLISHABLE_KEY } from "@/components/stripe-payment-form";
import { track } from "@/lib/analytics";
const bottle = { url: "/media/acquire-whole-bottle.webp" };

/** Automatic email reply to a question about a work. */
function enquiryReply(work: Work) {
  return [`Thank you for your message about "${work.title}" (${work.year}). I'll reply within a day.`, "Iana Levman"].join("\n\n");
}

/** Card payments show only with live Stripe keys; with test keys buyers send a request instead. */
const PAYMENTS_LIVE = !!STRIPE_PUBLISHABLE_KEY?.startsWith("pk_live_");

/** Automatic email reply to a purchase request. */
function requestReply(work: Work) {
  return [`Thank you for your request for "${work.title}" (${work.year}). I'll write to you within a day about payment and delivery.`, "Iana Levman"].join("\n\n");
}

/**
 * Side panel for a work.
 * For sale with live payments: "Buy now" opens Stripe's payment form right here; "Ask about this work" opens a question form.
 * For sale without live payments: one "Request" button and a contact form.
 * On request (video): the question form only.
 */
export function AcquireSheet({ work }: { work: Work }) {
  const enquiry = !!work.onRequest;
  const [open, setOpen] = useState(false);
  const [asking, setAsking] = useState(enquiry);
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [canPay, setCanPay] = useState(false);
  const [paying, setPaying] = useState(false);
  const router = useRouter();
  const canGoBack = useCanGoBack();
  useEffect(() => {
    if (!open || enquiry || !PAYMENTS_LIVE) return;
    checkoutEnabled().then((r) => setCanPay(r.enabled)).catch(() => setCanPay(false));
  }, [open, enquiry]);
  const payFailed = useCallback(() => {
    setPaying(false);
    toast("Card payment couldn't start. Please try again or ask about this work.");
  }, []);
  const reset = () => { setDone(false); setPaying(false); setAsking(enquiry); };
  // A work for sale while card payments are off: the form is a purchase request.
  const request = !enquiry && !canPay;
  const field = "border-b border-[color:var(--ruling)] bg-transparent py-2 text-[15px] outline-none focus:border-[color:var(--action-ink)]";

  return (
    <Sheet open={open} onOpenChange={(o) => { setOpen(o); if (!o) reset(); }}>
      <SheetTrigger asChild>
        {enquiry ? (
          <Button variant="lettering" className="ui-button" onClick={() => track("inquire_click", { artwork_id: work.slug })}>Ask about this work</Button>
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
          {!enquiry && (
            <p className="text-sm font-normal text-muted-foreground">
              {work.category === "Prints"
                ? "Price includes delivery anywhere in the world."
                : "Price includes insured delivery anywhere in the world and a certificate of authenticity."}{" "}
              {/* New tab, so a buyer in the middle of paying doesn't leave the panel. */}
              <a href="/shipping" target="_blank" rel="noopener" className="underline underline-offset-4">Shipping and documents ↗</a>
            </p>
          )}
        </div>

        {paying ? (
          <div className="relative z-10 mt-6 flex flex-col gap-3">
            <StripePaymentForm slug={work.slug} onFail={payFailed} />
            <button type="button" onClick={() => setPaying(false)} className="ui-control self-start opacity-70 hover:opacity-100">← Back</button>
          </div>
        ) : (
          <>
            {/* Without card payments, "Request" just opens the form; once it's open only "Send" remains, so there is one clear button. */}
            {!enquiry && !(request && asking) && (
              <div className="relative z-10 mt-6 flex flex-col items-stretch gap-3">
                {canPay && (
                  <Button variant="default" onClick={() => { setAsking(false); setPaying(true); track("begin_checkout", { artwork_id: work.slug, value: Number(work.price.replace(/[^\d]/g, "")) || 0, currency: "EUR" }); }} className="purchase-action purchase-primary">Buy now</Button>
                )}
                <Button variant="secondary" onClick={() => { setDone(false); if (!asking) track("inquire_click", { artwork_id: work.slug, kind: canPay ? "question" : "request" }); setAsking((a) => !a); }} aria-expanded={asking}
                  className={canPay ? "purchase-action purchase-secondary" : "purchase-action purchase-primary"}>{canPay ? "Ask about this work" : "Request"}</Button>
              </div>
            )}

            {done ? (
              <p className="relative z-10 mt-6 text-[15px] leading-relaxed" role="status">{request ? "Thank you. Your request has reached me. I'll write to you within a day about payment and delivery." : "Thank you. Your message has reached me. I'll reply within a day."}</p>
            ) : asking && (
              <form className="relative z-10 mt-4 flex flex-col gap-4 py-2"
                onSubmit={async (e) => {
                  e.preventDefault(); const f = new FormData(e.currentTarget); setSending(true);
                  const get = (k: string) => String(f.get(k) ?? "").trim();
                  const ok = await sendForm(request ? "Purchase request" : "Artwork enquiry", {
                    artwork: `${work.title} (${work.year})`, ...(work.price ? { price: work.price } : {}),
                    name: get("name"), email: get("email"), ...(request ? { phone: get("phone") } : {}), message: get("message"),
                  }, request ? requestReply(work) : enquiryReply(work));
                  setSending(false);
                  if (ok) track("generate_lead", { artwork_id: work.slug, method: ok });
                  if (ok === "sent") {
                    // Thank the visitor, close the panel and take them back to where they were browsing (e.g. Works on Paper).
                    toast(request ? "Thank you. Your request has reached me. I'll write to you within a day about payment and delivery." : "Thank you. Your message has reached me. I'll reply within a day.", { duration: 8000 });
                    setOpen(false); reset();
                    setTimeout(() => { if (canGoBack) router.history.back(); else void router.navigate({ to: "/" }); }, 350);
                  }
                  else if (ok === "mailto") toast(MAIL_OPENED);
                  else toast(SEND_FAILED);
                }}>
                <label className="flex flex-col gap-1">
                  <span className="ui-control opacity-70">Your name</span>
                  <input required name="name" type="text" autoComplete="name" className={field} />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="ui-control opacity-70">Email</span>
                  <input required name="email" type="email" autoComplete="email" className={field} />
                </label>
                {request && (
                  <label className="flex flex-col gap-1">
                    <span className="ui-control opacity-70">Phone (optional)</span>
                    <input name="phone" type="tel" autoComplete="tel" className={field} />
                  </label>
                )}
                <label className="flex flex-col gap-1">
                  <span className="ui-control opacity-70">{request ? "Message (optional)" : "Question"}</span>
                  <textarea required={!request} name="message" rows={3} className="rounded-[3px] border border-[color:var(--ruling)] bg-transparent p-2 text-[15px] focus:outline-[color:var(--action-ink)]" />
                </label>
                <Button type="submit" variant={request ? "default" : "lettering"} disabled={sending} className={request ? "purchase-action purchase-primary self-stretch" : "ui-button self-start"}>{sending ? "Sending…" : "Send"}</Button>
              </form>
            )}
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

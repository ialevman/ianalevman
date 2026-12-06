import { useCallback, useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetTrigger } from "@/components/ui/sheet";
import type { Work } from "@/data/works";
import { Button } from "@/components/ui/button";
import { sendForm, SEND_FAILED, MAIL_OPENED } from "@/lib/send-form";
import { checkoutEnabled } from "@/lib/checkout";
import { StripePaymentForm, STRIPE_PUBLISHABLE_KEY } from "@/components/stripe-payment-form";
const bottle = { url: "/media/acquire-whole-bottle.webp" };

/** Automatic reply the buyer receives by email right after sending a purchase request. */
function purchaseReply(work: Work) {
  return [
    `Thank you for your request to acquire "${work.title}" (${work.year}).`,
    `It has reached me, and I'll write back within an hour with the payment details and delivery to your address. The price, ${work.price}, already includes insured delivery and a certificate of authenticity.`,
    "Iana Levman",
  ].join("\n\n");
}

/** Automatic reply to a question about a work shown on request (video). */
function enquiryReply(work: Work) {
  return [`Thank you for your message about "${work.title}" (${work.year}). I'll reply within a day.`, "Iana Levman"].join("\n\n");
}

/**
 * Side panel for a work. For sale: a purchase request that emails the artist (the buyer gets an automatic reply
 * and payment details follow by email). On request (video): a question form.
 * When the Stripe key is set on the server, a card "Buy now" appears above the request form.
 */
export function AcquireSheet({ work }: { work: Work }) {
  const enquiry = !!work.onRequest;
  const [open, setOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [canPay, setCanPay] = useState(false);
  const [paying, setPaying] = useState(false);
  useEffect(() => {
    if (!open || enquiry || !STRIPE_PUBLISHABLE_KEY) return;
    checkoutEnabled().then((r) => setCanPay(r.enabled)).catch(() => setCanPay(false));
  }, [open, enquiry]);
  const payFailed = useCallback(() => {
    setPaying(false);
    toast("Card payment couldn't start. Please send a request below instead.");
  }, []);
  const field = "border-b border-[color:var(--ruling)] bg-transparent py-2 text-[15px] outline-none focus:border-[color:var(--action-ink)]";

  return (
    <Sheet open={open} onOpenChange={(o) => { setOpen(o); if (!o) { setDone(false); setPaying(false); } }}>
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
          {!enquiry && <p className="text-sm font-normal text-muted-foreground">Price includes insured delivery anywhere in the world and a certificate of authenticity. <Link to="/shipping" className="underline underline-offset-4">Shipping and documents</Link></p>}
        </div>

        {canPay && !done && (
          <div className="relative z-10 mt-6 flex flex-col gap-3">
            {paying ? (
              <>
                <StripePaymentForm slug={work.slug} onFail={payFailed} />
                <button type="button" onClick={() => setPaying(false)} className="ui-control self-start opacity-70 hover:opacity-100">← Back</button>
              </>
            ) : (
              <>
                <Button variant="default" onClick={() => setPaying(true)} className="purchase-action purchase-primary">Buy now</Button>
                <p className="ui-control text-center opacity-60">or request payment details by email</p>
              </>
            )}
          </div>
        )}

        {paying ? null : done ? (
          <div className="relative z-10 mt-8 space-y-3" role="status">
            {enquiry && <p className="text-lg font-medium">Thank you.</p>}
            <p className="text-[15px] leading-relaxed">
              {enquiry
                ? "Your message has reached me. I'll reply within a day."
                : "Thank you for your request. Please check your email for the payment details."}
            </p>
          </div>
        ) : (
          <form className="relative z-10 mt-6 flex flex-col gap-4"
            onSubmit={async (e) => {
              e.preventDefault(); const f = new FormData(e.currentTarget); setSending(true);
              const get = (k: string) => String(f.get(k) ?? "").trim();
              const fields: Record<string, string> = enquiry
                ? { artwork: `${work.title} (${work.year})`, name: get("name"), email: get("email"), message: get("message") }
                : { artwork: `${work.title} (${work.year})`, price: work.price, name: get("name"), email: get("email"), country: get("country"), message: get("message") };
              const ok = await sendForm(enquiry ? "Artwork enquiry" : "Purchase request", fields, enquiry ? enquiryReply(work) : purchaseReply(work));
              setSending(false);
              if (ok === "sent") setDone(true);
              else if (ok === "mailto") toast(MAIL_OPENED);
              else toast(SEND_FAILED);
            }}>
            {!enquiry && (
              <p className="text-[15px] leading-relaxed">
                {canPay ? "Prefer a bank transfer? " : ""}Leave your details and your request will come to me by email. I'll reply within an hour with the payment details.
              </p>
            )}
            <label className="flex flex-col gap-1">
              <span className="ui-control opacity-70">Your name</span>
              <input required name="name" type="text" autoComplete="name" className={field} />
            </label>
            <label className="flex flex-col gap-1">
              <span className="ui-control opacity-70">Email</span>
              <input required name="email" type="email" autoComplete="email" className={field} />
            </label>
            {!enquiry && (
              <label className="flex flex-col gap-1">
                <span className="ui-control opacity-70">Country for delivery</span>
                <input required name="country" type="text" autoComplete="country-name" className={field} />
              </label>
            )}
            <label className="flex flex-col gap-1">
              <span className="ui-control opacity-70">{enquiry ? "Question" : "Message (optional)"}</span>
              <textarea name="message" rows={3} required={enquiry} className="rounded-[3px] border border-[color:var(--ruling)] bg-transparent p-2 text-[15px] focus:outline-[color:var(--action-ink)]" />
            </label>
            <Button type="submit" variant="default" disabled={sending} className={enquiry ? "ui-button self-start" : canPay ? "purchase-action purchase-secondary" : "purchase-action purchase-primary"}>
              {sending ? "Sending…" : enquiry ? "Send" : "Send request"}
            </Button>
          </form>
        )}
      </SheetContent>
    </Sheet>
  );
}

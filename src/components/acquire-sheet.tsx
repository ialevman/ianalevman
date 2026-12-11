import { useState } from "react";
import { toast } from "sonner";
import { Link, useCanGoBack, useRouter } from "@tanstack/react-router";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetTrigger } from "@/components/ui/sheet";
import type { Work } from "@/data/works";
import { Button } from "@/components/ui/button";
import { sendForm, SEND_FAILED, MAIL_OPENED } from "@/lib/send-form";
import { track } from "@/lib/analytics";

/** Automatic email reply to an enquiry. */
function enquiryReply(work: Work, forSale: boolean) {
  return [
    forSale
      ? `Thank you for your enquiry about "${work.title}" (${work.year}). I'll write to you within a day with the details, delivery and payment.`
      : `Thank you for your message about "${work.title}" (${work.year}). I'll reply within a day.`,
    "Iana Levman",
  ].join("\n\n");
}

/**
 * Gallery-style enquiry: one "Enquire" button opens a short form (no cart, no checkout).
 * For a work that is available, the form says so and the artist replies with details and a payment link.
 * For video works (price on request) it is the same form, worded as a question.
 */
export function AcquireSheet({ work }: { work: Work }) {
  const forSale = !work.onRequest;
  const [open, setOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const router = useRouter();
  const canGoBack = useCanGoBack();
  const field = "border-b border-[color:var(--ruling)] bg-transparent py-2 text-[15px] outline-none focus:border-[color:var(--action-ink)]";

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="lettering" className="ui-button" onClick={() => track("inquire_click", { artwork_id: work.slug, kind: forSale ? "enquire" : "question" })}>
          {forSale ? "Enquire" : "Ask about this work"}
        </Button>
      </SheetTrigger>
      <SheetContent className="gallery-lettering w-full overflow-y-auto border-l border-[color:var(--ruling)] bg-background sm:max-w-md [&>button]:top-3 [&>button]:right-3 [&>button]:z-20 [&>button]:flex [&>button]:size-11 [&>button]:items-center [&>button]:justify-center [&>button]:opacity-100 [&>button]:shadow-none [&>button]:ring-0 [&>button]:outline-none [&>button]:focus:ring-0 [&>button]:focus:ring-offset-0 [&>button]:focus:outline-none [&>button]:focus-visible:outline-none [&>button>svg]:size-7">
        <SheetHeader>
          <SheetTitle className="page-title text-[32px]">{forSale ? "Enquire" : "Ask"}</SheetTitle>
          <SheetDescription className="text-[15px] font-normal text-foreground">{work.title}, {work.year}</SheetDescription>
        </SheetHeader>
        <div className="relative z-10 mt-2 space-y-2 px-0 text-[15px]">
          <p className="ui-control opacity-70">{[work.medium, work.size, work.duration].filter(Boolean).join(" · ")}</p>
          {forSale && (
            <p className="text-sm font-normal text-muted-foreground">
              Available · {work.price}, including insured delivery and a certificate of authenticity.{" "}
              <Link to="/collecting" target="_blank" className="underline underline-offset-4">How collecting works ↗</Link>
            </p>
          )}
        </div>

        <form className="relative z-10 mt-4 flex flex-col gap-4 py-2"
          onSubmit={async (e) => {
            e.preventDefault(); const f = new FormData(e.currentTarget); setSending(true);
            const get = (k: string) => String(f.get(k) ?? "").trim();
            const ok = await sendForm(forSale ? "Purchase request" : "Artwork enquiry", {
              artwork: `${work.title} (${work.year})`, ...(work.price ? { price: work.price } : {}),
              name: get("name"), email: get("email"), ...(forSale ? { phone: get("phone") } : {}), message: get("message"),
            }, enquiryReply(work, forSale));
            setSending(false);
            if (ok) track("generate_lead", { artwork_id: work.slug, method: ok });
            if (ok === "sent") {
              // Thank the visitor, close the panel and take them back to where they were browsing.
              toast(forSale ? "Thank you. Your enquiry has reached me. I'll write to you within a day." : "Thank you. Your message has reached me. I'll reply within a day.", { duration: 8000 });
              setOpen(false);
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
          {forSale && (
            <label className="flex flex-col gap-1">
              <span className="ui-control opacity-70">Phone (optional)</span>
              <input name="phone" type="tel" autoComplete="tel" className={field} />
            </label>
          )}
          <label className="flex flex-col gap-1">
            <span className="ui-control opacity-70">{forSale ? "Message (optional)" : "Question"}</span>
            <textarea required={!forSale} name="message" rows={3} className="rounded-[3px] border border-[color:var(--ruling)] bg-transparent p-2 text-[15px] focus:outline-[color:var(--action-ink)]" />
          </label>
          <Button type="submit" variant="default" disabled={sending} className="purchase-action purchase-primary self-stretch">{sending ? "Sending…" : "Send"}</Button>
        </form>
      </SheetContent>
    </Sheet>
  );
}

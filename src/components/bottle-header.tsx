import { useEffect, useState, type MouseEvent } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import { ARTIST } from "@/data/works";
const half = { url: "/media/bottle-restored-cap.webp" };
import { ArrowUp, Instagram, Menu, Send } from "lucide-react";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { shouldHideBottle, shouldRenderBottle } from "@/lib/header-scroll";

const NAV = [
  { to: "/", hash: "artworks", label: "Works", exact: true },
  { to: "/cv", hash: undefined, label: "CV", exact: false },
  { to: "/about", hash: undefined, label: "About", exact: false },
  { to: "/press", hash: undefined, label: "Press", exact: false },
] as const;

/** Smooth unless the visitor asked their device for less motion. */
function scrollBehavior(): ScrollBehavior {
  return typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
}

function NavItem({ to, hash, label, exact, className = "bottle-label-link", onClick }: { to: (typeof NAV)[number]["to"]; hash?: string | undefined; label: string; exact: boolean; className?: string; onClick?: () => void }) {
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.();
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    // Already at this address: the router would put the old scroll position back, so scroll here instead.
    const { pathname, search, hash: current } = window.location;
    const section = hash && pathname === to && !search && current === `#${hash}` ? document.getElementById(hash) : null;
    if (!section) return;
    event.preventDefault();
    section.scrollIntoView({ behavior: scrollBehavior() });
  };
  return (
    <Link to={to} {...(hash ? { hash, hashScrollIntoView: { behavior: scrollBehavior() } } : {})} activeOptions={{ exact }} className={className} activeProps={{ className: "is-active" }} onClick={handleClick}>
      {label}
    </Link>
  );
}

/** Half-bottle body with its full cap and neck restored; lettering stays accessible over the transparent image. */
export function BottleHeader() {
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = useLocation({ select: (location) => location.pathname });

  useEffect(() => {
    let frame = 0;
    const update = () => {
      const artworks = document.querySelector<HTMLElement>("[data-artworks-start]");
      const bottle = document.querySelector<HTMLElement>(".bottle-header");
      setHidden(shouldHideBottle(artworks?.getBoundingClientRect().top ?? null, bottle?.offsetHeight ?? 0));
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    const observer = new ResizeObserver(schedule);
    observer.observe(document.body);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [pathname]);

  if (!shouldRenderBottle(pathname)) return null;

  return (
    <>
    <header data-hidden={hidden} aria-hidden={hidden} className="bottle-header pointer-events-none sticky top-0 z-40">
      <div className="bottle-header-scene relative mx-auto w-full">
        <img src={half.url} alt="" aria-hidden width={2171} height={339} className="bottle-header-image block w-full" />
        <Link to="/" aria-label={ARTIST} className="bottle-neck-name pointer-events-auto">
          {ARTIST}
        </Link>
        <nav aria-label="Main navigation" className="bottle-label-nav pointer-events-auto">
          {NAV.map((n) => <NavItem key={n.to} {...n} />)}
          <Button asChild variant="lettering" size="icon" className="bottle-social"><a href="https://www.instagram.com/ia_levman?evlk=MWZsbjZrbmF6d3ZvaQ%3D%3D&utm_source=qr" target="_blank" rel="noopener noreferrer" aria-label="Instagram" title="Instagram"><Instagram aria-hidden /></a></Button>
          <Button asChild variant="lettering" size="icon" className="bottle-social"><a href="https://t.me/ialevman" target="_blank" rel="noopener noreferrer" aria-label="Telegram" title="Telegram"><Send aria-hidden /></a></Button>
        </nav>
        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
          <SheetTrigger asChild>
            <Button variant="lettering" size="icon" className="bottle-burger pointer-events-auto" aria-label="Open menu"><Menu aria-hidden /></Button>
          </SheetTrigger>
          <SheetContent side="top" className="bottle-menu">
            <SheetTitle className="sr-only">Menu</SheetTitle>
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {NAV.map((n) => <NavItem key={n.to} {...n} className="bottle-menu-link" onClick={() => setMenuOpen(false)} />)}
            </nav>
            <div className="mt-4 flex gap-4">
              <a href="https://www.instagram.com/ia_levman" target="_blank" rel="noopener noreferrer" className="bottle-menu-link text-xl">Instagram</a>
              <a href="https://t.me/ialevman" target="_blank" rel="noopener noreferrer" className="bottle-menu-link text-xl">Telegram</a>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
    {hidden && (
      <Button variant="lettering" size="icon" className="back-to-header fixed bottom-6 right-4 z-50 md:right-6"
        aria-label="Back to top" title="Back to top"
        onClick={() => window.scrollTo({ top: 0, behavior: scrollBehavior() })}>
        <ArrowUp aria-hidden />
      </Button>
    )}
    </>
  );
}

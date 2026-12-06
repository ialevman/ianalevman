import { useEffect, useRef, useState } from "react";
import { useLocation } from "@tanstack/react-router";
import { GA_ID, getConsent, initAnalytics, setConsent, trackPageView } from "@/lib/analytics";

/**
 * Page views on route changes, plus a small consent bar until the visitor decides.
 * GA counts the first page itself when it loads; the router's navigations are invisible to GA's
 * own history tracking, so later pages are sent from here.
 */
export function AnalyticsConsent() {
  const pathname = useLocation({ select: (l) => l.pathname });
  const [ask, setAsk] = useState(false);
  const firstPage = useRef(true);

  useEffect(() => { initAnalytics(); setAsk(!!GA_ID && getConsent() === null); }, []);
  // A short delay so the new page's <title> is in place before the page view is sent.
  useEffect(() => {
    if (!GA_ID) return;
    if (firstPage.current) { firstPage.current = false; return; }
    const t = setTimeout(() => trackPageView(pathname), 400);
    return () => clearTimeout(t);
  }, [pathname]);

  if (!ask) return null;
  return (
    <div role="dialog" aria-label="Analytics consent" className="consent-bar">
      <p>I'd like to see which works people look at, using Google Analytics. No names or emails are collected.</p>
      <div className="flex gap-3">
        <button type="button" className="ui-button" onClick={() => { setConsent("granted"); setAsk(false); }}>Accept</button>
        <button type="button" className="ui-control opacity-70 hover:opacity-100" onClick={() => { setConsent("denied"); setAsk(false); }}>Decline</button>
      </div>
    </div>
  );
}

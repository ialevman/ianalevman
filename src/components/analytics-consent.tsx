import { useEffect, useState } from "react";
import { GA_ID, getConsent, initAnalytics, setConsent } from "@/lib/analytics";

/** A small consent bar until the visitor decides. GA itself counts page views, route changes included. */
export function AnalyticsConsent() {
  const [ask, setAsk] = useState(false);

  useEffect(() => { initAnalytics(); setAsk(!!GA_ID && getConsent() === null); }, []);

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

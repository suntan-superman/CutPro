"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import {
  getAnalyticsPreference,
  measurementId,
  openPreferencesEvent,
  setAnalyticsPreference,
  subscribeToAnalyticsPreference,
  syncAnalyticsPage,
  trackEvent,
} from "@/lib/analytics";

const serverPreference = () => null;

export default function Analytics({ origin, publicPaths }) {
  const pathname = usePathname();
  const preference = useSyncExternalStore(subscribeToAnalyticsPreference, getAnalyticsPreference, serverPreference);
  const [reviewing, setReviewing] = useState(false);

  useEffect(() => {
    syncAnalyticsPage(pathname, origin, publicPaths);
  }, [pathname, origin, publicPaths, preference]);

  useEffect(() => {
    if (!measurementId) return;
    const openPreferences = () => setReviewing(true);
    const onClick = (event) => {
      if (event.target instanceof Element && event.target.closest('a[data-phone-cta][href^="tel:"]')) {
        trackEvent("phone_click");
      }
    };

    window.addEventListener(openPreferencesEvent, openPreferences);
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener(openPreferencesEvent, openPreferences);
      document.removeEventListener("click", onClick);
    };
  }, []);

  if (!measurementId || !publicPaths.includes(pathname) || (!reviewing && preference)) return null;

  const choose = (value) => {
    setAnalyticsPreference(value);
    setReviewing(false);
  };

  return (
    <aside className="analytics-preferences" aria-label="Analytics preferences">
      <div>
        <strong>Optional analytics</strong>
        <p>Allow analytics to help us understand how visitors use CutPro’s website. <Link href="/privacy">Privacy Policy</Link></p>
      </div>
      <div className="analytics-preferences-actions">
        <button className="button button-outline" type="button" onClick={() => choose("denied")}>Decline analytics</button>
        <button className="button button-primary" type="button" onClick={() => choose("granted")}>Allow analytics</button>
      </div>
    </aside>
  );
}

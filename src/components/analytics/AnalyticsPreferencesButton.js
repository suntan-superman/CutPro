"use client";

import { measurementId, openPreferencesEvent } from "@/lib/analytics";

export default function AnalyticsPreferencesButton() {
  if (!measurementId) return null;
  return <button className="analytics-preferences-link" type="button" onClick={() => window.dispatchEvent(new Event(openPreferencesEvent))}>Analytics preferences</button>;
}

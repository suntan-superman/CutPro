export const measurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim();
export const preferenceKey = "cutpro_analytics_consent";
export const preferenceEvent = "cutpro:analytics-consent";
export const openPreferencesEvent = "cutpro:open-analytics-preferences";

const events = new Set(["generate_lead", "phone_click", "estimate_start", "estimate_submit"]);
let preferenceInMemory;
let tagInitialized = false;
let activePage = null;
let lastPageView = null;

export function getAnalyticsPreference() {
  if (typeof window === "undefined") return null;
  try {
    return preferenceInMemory ?? window.localStorage.getItem(preferenceKey);
  } catch {
    return preferenceInMemory ?? null;
  }
}

export function subscribeToAnalyticsPreference(callback) {
  const onStorage = (event) => {
    if (event.key === preferenceKey || event.key === null) {
      preferenceInMemory = undefined;
      if (getAnalyticsPreference() !== "granted") suspendAnalytics();
      callback();
    }
  };
  window.addEventListener(preferenceEvent, callback);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(preferenceEvent, callback);
    window.removeEventListener("storage", onStorage);
  };
}

function consentSettings(analyticsStorage) {
  return {
    analytics_storage: analyticsStorage,
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  };
}

export function setAnalyticsPreference(preference) {
  if (preference !== "granted" && preference !== "denied") return;
  preferenceInMemory = preference;
  try {
    window.localStorage.setItem(preferenceKey, preference);
  } catch {
    // Keep the choice for this page if browser storage is unavailable.
  }
  if (preference === "denied") suspendAnalytics();
  window.dispatchEvent(new Event(preferenceEvent));
}

function suspendAnalytics() {
  activePage = null;
  if (!tagInitialized || window[`ga-disable-${measurementId}`]) return;
  window[`ga-disable-${measurementId}`] = true;
  window.gtag("consent", "update", consentSettings("denied"));
}

export function analyticsReferrer(referrer, origin, allowedPaths) {
  if (!referrer) return "";
  try {
    const url = new URL(referrer);
    if (!["http:", "https:"].includes(url.protocol)) return "";
    return url.origin === origin && allowedPaths.includes(url.pathname)
      ? `${origin}${url.pathname}`
      : url.origin;
  } catch {
    return "";
  }
}

function loadTag(page) {
  window.dataLayer ||= [];
  window.gtag ||= function gtag() {
    window.dataLayer.push(arguments);
  };
  window.gtag("consent", "default", consentSettings("denied"));
  window.gtag("consent", "update", consentSettings("granted"));
  window.gtag("set", "ads_data_redaction", true);
  // Apply manual page-view and sanitized URL defaults before tag initialization.
  window.gtag("set", { send_page_view: false, ...page });
  window.gtag("js", new Date());
  window.gtag("config", measurementId, {
    send_page_view: false,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    ...page,
  });

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
  document.head.appendChild(script);
  tagInitialized = true;
}

export function syncAnalyticsPage(pathname, origin, allowedPaths) {
  const allowed = window.location.origin === origin && allowedPaths.includes(pathname);
  if (!measurementId || !allowed || getAnalyticsPreference() !== "granted") {
    if (!allowed) lastPageView = null;
    suspendAnalytics();
    return;
  }

  const pageLocation = `${origin}${pathname}`;
  const page = activePage?.page_location === pageLocation
    ? activePage
    : {
        page_location: pageLocation,
        page_referrer: activePage?.page_location || analyticsReferrer(document.referrer, origin, allowedPaths),
      };

  const wasDisabled = window[`ga-disable-${measurementId}`];
  window[`ga-disable-${measurementId}`] = false;
  if (!tagInitialized) {
    loadTag(page);
  } else if (wasDisabled) {
    window.gtag("consent", "update", consentSettings("granted"));
  }
  if (activePage !== page && tagInitialized) window.gtag("set", page);
  activePage = page;

  if (lastPageView !== pageLocation) {
    lastPageView = pageLocation;
    window.gtag("event", "page_view", { send_to: measurementId, ...page });
  }
}

export function trackEvent(name) {
  if (typeof window === "undefined" || !events.has(name) || !activePage) return;
  if (getAnalyticsPreference() !== "granted" || window[`ga-disable-${measurementId}`]) return;
  if (activePage.page_location !== `${window.location.origin}${window.location.pathname}`) return;

  window.gtag("event", name, { send_to: measurementId, ...activePage });
}

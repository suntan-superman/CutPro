import assert from "node:assert/strict";
import test from "node:test";

test("GA4 loads after consent and tracks only consented public paths and allowed events", async () => {
  const originalMeasurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
  process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID = "G-TESTCUTPRO";
  const analytics = await import("../src/lib/analytics.js");
  const paths = ["/", "/articles/example", "/contact"];
  const origin = "https://cutprotree.com";
  const scripts = [];
  const storage = new Map();
  const browser = new EventTarget();
  browser.location = { origin, pathname: "/", search: "?source=private-test-value" };
  browser.localStorage = { getItem: (key) => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value) };
  globalThis.window = browser;
  globalThis.document = {
    referrer: "https://search.example/result?q=private-referrer-value",
    createElement: () => ({}),
    head: { appendChild: (script) => scripts.push(script) },
  };

  try {
    const sync = () => analytics.syncAnalyticsPage(browser.location.pathname, origin, paths);
    const eventCalls = () => Array.from(browser.dataLayer ?? [], (entry) => [...entry]).filter(([type]) => type === "event");

    sync();
    analytics.trackEvent("phone_click");
    assert.equal(scripts.length, 0);
    assert.deepEqual(eventCalls(), []);

    analytics.setAnalyticsPreference("granted");
    sync();
    sync();
    assert.equal(scripts.length, 1);
    assert.equal(scripts[0].src, "https://www.googletagmanager.com/gtag/js?id=G-TESTCUTPRO");
    const [defaultConsent, grantedConsent] = browser.dataLayer;
    assert.equal(defaultConsent[2].analytics_storage, "denied");
    assert.equal(grantedConsent[2].analytics_storage, "granted");
    assert.deepEqual(
      [grantedConsent[2].ad_storage, grantedConsent[2].ad_user_data, grantedConsent[2].ad_personalization],
      ["denied", "denied", "denied"]
    );
    assert.deepEqual([...browser.dataLayer[3]], ["set", {
      send_page_view: false,
      page_location: origin + "/",
      page_referrer: "https://search.example",
    }]);
    assert.equal(browser.dataLayer[4][0], "js");
    assert.equal(eventCalls().length, 1);
    assert.deepEqual(eventCalls()[0], ["event", "page_view", {
      send_to: "G-TESTCUTPRO",
      page_location: origin + "/",
      page_referrer: "https://search.example",
    }]);

    browser.location.pathname = "/articles/example";
    sync();
    analytics.trackEvent("phone_click", { phone: "private-test-value" });
    analytics.trackEvent("unapproved_event");
    assert.deepEqual(eventCalls().map(([, name]) => name), ["page_view", "page_view", "phone_click"]);
    assert.equal(eventCalls().at(-1)[2].page_referrer, origin + "/");
    assert.doesNotMatch(JSON.stringify(browser.dataLayer), /private-/);

    analytics.setAnalyticsPreference("denied");
    analytics.trackEvent("generate_lead");
    assert.equal(browser["ga-disable-G-TESTCUTPRO"], true);
    assert.equal(eventCalls().length, 3);
    assert.equal(storage.get(analytics.preferenceKey), "denied");

    analytics.setAnalyticsPreference("granted");
    browser.location.pathname = "/admin/leads/example";
    sync();
    analytics.trackEvent("phone_click");
    assert.equal(eventCalls().length, 3);

    browser.location.pathname = "/contact";
    sync();
    analytics.trackEvent("generate_lead");
    assert.deepEqual(eventCalls().slice(-2).map(([, name]) => name), ["page_view", "generate_lead"]);
    assert.equal(scripts.length, 1);
  } finally {
    delete globalThis.window;
    delete globalThis.document;
    if (originalMeasurementId === undefined) delete process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
    else process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID = originalMeasurementId;
  }
});

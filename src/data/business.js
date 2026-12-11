import { getBusinessPhone } from "../lib/phone.js";

// This is the only business phone source. Never substitute a different number.
const configuredPhone = process.env.NEXT_PUBLIC_BUSINESS_PHONE_DISPLAY?.trim() || "";

export const business = {
  name: "CUTPRO Tree Service",
  shortName: "CUTPRO",
  ...getBusinessPhone(configuredPhone),
  email: null,
  canonicalUrl: process.env.NODE_ENV === "production"
    ? "https://cutprotree.com"
    : process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  tagline: "Professional Tree Care in Bakersfield & Surrounding Areas",
  summary:
    "CUTPRO Tree Service provides tree trimming, tree removal, stump grinding, emergency tree service, trash hauling, and fence building in Bakersfield and surrounding areas.",
  primaryCity: "Bakersfield",
  region: "CA",
  areaServed: ["Bakersfield", "Kern County"],
  hours: null,
  afterHoursNote:
    "For urgent tree concerns, call to describe the situation and confirm availability.",
  emergencyServiceAvailable: true,
  announcement: null,
  socialLinks: [],
  license: null,
  address: null,
};

export const primaryNavigation = [
  { href: "/services", label: "Services" },
  { href: "/service-areas", label: "Service Areas" },
  { href: "/gallery", label: "Gallery" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

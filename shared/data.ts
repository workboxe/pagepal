// The only place company and app details are declared. Edit here, then restart the apps.
export const brand = {
  name: "PagePal",
  tagline: "Print. Pay. Pick up. No queue.",
  description: "Order campus printing from your phone and collect it when it is ready.",
  portalName: "Business Portal",
  adminName: "Admin",
  supportEmail: "support@example.com",
  supportPhone: "+234 800 000 0000",
  supportHours: "Monday to Saturday, 8am to 6pm",
  website: "https://example.com",
  currency: "NGN",
  locale: "en-NG",
  timezone: "Africa/Lagos",
  // Used for app identifiers and deep links. Keep lowercase with no spaces.
  slug: "pagepal",
  bundleId: "com.workboxe.pagepal",
  version: "1.0.0",
  logo: {
    // Source files in shared/brand. Replace them and run: node scripts/brand.mjs
    sourceLight: "shared/brand/logo-light.svg",
    sourceDark: "shared/brand/logo-dark.svg",
    webLight: "/brand/logo-light.svg",
    webDark: "/brand/logo-dark.svg",
    webIcon: "/brand/icon.png",
  },
};

// The pilot serves one campus. Only the city is used, to point map searches the right way.
export const area = { city: "Owerri" };

// The pilot university and its campus areas. The admin console lists these under Universities.
export const school = {
  name: "Pilot University",
  shortName: "PU",
  type: "Federal" as const,
  state: "Imo",
  campuses: [
    { id: "cp1", name: "SOPS area", shortName: "SOPS", address: "SOPS Complex and the library road" },
    { id: "cp2", name: "SEET area", shortName: "SEET", address: "SEET Complex and the student union building" },
    { id: "cp3", name: "SMAT area", shortName: "SMAT", address: "SMAT Building and Eziobodo gate" },
  ],
};

// Virtual account provider shown in the student wallet. No integration is wired yet.
export const walletProvider = {
  name: "Squad",
  company: "GTCO",
  bank: "GTBank",
  minTopUp: 100,
};

export const storageKeys = {
  state: "app.demo.state.v2",
  appearance: "app.appearance",
  onboarded: "app.onboarded",
  scans: "app.demo.scans.v1",
};

export const demo = {
  otp: "246810",
  studentEmail: "ada.obi@student.example.com",
  shopEmail: "owner@quadprints.example.com",
  adminEmail: "ops@example.com",
};

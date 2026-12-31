import { beforeEach, describe, expect, it, vi } from "vitest";
import { createGoogleAnalytics } from ".";

const ID = "G-TEST";
let scripts: { src: string }[];
let written: string[];
const sent = () => ((window as unknown as { dataLayer?: ArrayLike<unknown>[] }).dataLayer ?? []).map((c) => Array.from(c));

beforeEach(() => {
  scripts = [];
  written = [];
  vi.stubGlobal("window", { location: { origin: "https://site.app", hostname: "www.site.app" } });
  vi.stubGlobal("document", {
    createElement: () => ({}),
    head: { append: (script: { src: string }) => scripts.push(script) },
    get cookie() {
      return "_ga=1; theme=dark; _ga_TEST=2";
    },
    set cookie(value: string) {
      written.push(value);
    },
  });
});

describe("Google Analytics", () => {
  it("loads and sends nothing without permission", () => {
    const analytics = createGoogleAnalytics(ID);
    analytics.allow(false);
    analytics.describe({ art_style: "gionStreet", app_language: "es" });
    analytics.page("/habits");
    analytics.track("style_chosen", { style: "gionStreet" });
    expect(scripts).toEqual([]);
    expect(sent()).toEqual([]);
  });

  it("asks for no advertising before anything else, and knows who and where before starting", () => {
    const analytics = createGoogleAnalytics(ID);
    analytics.allow(true);
    analytics.describe({ art_style: "gionStreet", app_language: "es" });
    expect(sent()).toEqual([]);
    analytics.page("/habits");
    expect(sent()[0]).toEqual([
      "consent",
      "default",
      { analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" },
    ]);
    expect(sent()[1]).toEqual(["set", "user_properties", { art_style: "gionStreet", app_language: "es" }]);
    expect(sent()[2]).toEqual(["set", { page_location: "https://site.app/habits", page_title: "habits" }]);
    expect(sent()[4][2]).toMatchObject({ allow_google_signals: false });
    expect(sent()[4][2]).not.toHaveProperty("debug_mode");
  });

  it("sends events and every page after the first, which Google sends by itself", () => {
    const analytics = createGoogleAnalytics(ID);
    analytics.allow(true);
    analytics.page("/");
    analytics.page("/goals");
    analytics.track("button_click", { button: "add_habit" });
    expect(sent().filter(([command]) => command === "event")).toEqual([
      ["event", "page_view", { page_location: "https://site.app/goals", page_title: "goals" }],
      ["event", "button_click", { button: "add_habit" }],
    ]);
  });

  it("stops when permission is withdrawn, deletes only its cookies and loads once", () => {
    const analytics = createGoogleAnalytics(ID);
    analytics.allow(true);
    analytics.page("/");
    const before = sent().length;
    analytics.allow(false);
    analytics.track("onboarding_finished", {});
    expect(sent()).toHaveLength(before);
    expect((window as unknown as Record<string, unknown>)[`ga-disable-${ID}`]).toBe(true);
    expect(written.some((c) => c.startsWith("_ga=") && c.endsWith("domain=site.app"))).toBe(true);
    expect(written.some((c) => c.startsWith("theme"))).toBe(false);
    analytics.allow(true);
    analytics.page("/");
    expect(scripts).toHaveLength(1);
    expect((window as unknown as Record<string, unknown>)[`ga-disable-${ID}`]).toBe(false);
  });
});

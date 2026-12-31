import type { UsageAnalytics, UsageProfile } from "@/domain/analytics";

type TagWindow = Window & { dataLayer?: unknown[] } & Record<`ga-disable-${string}`, boolean | undefined>;

/** Google's queue only understands the arguments object, not an array. */
function gtag(..._command: unknown[]): void;
function gtag() {
  const tag = window as unknown as TagWindow;
  // eslint-disable-next-line prefer-rest-params
  (tag.dataLayer ??= []).push(arguments);
}

/** Google leaves its cookies on the widest domain the browser accepts. */
function deleteCookies() {
  const names = document.cookie.split("; ").map((pair) => pair.split("=")[0]).filter((name) => name === "_ga" || name.startsWith("_ga_"));
  const parts = window.location.hostname.split(".");
  const domains = ["", ...parts.map((_, i) => `; domain=${parts.slice(i).join(".")}`)];
  for (const name of names) for (const domain of domains) document.cookie = `${name}=; path=/; max-age=0${domain}`;
}

/**
 * Google Analytics 4. Page changes are sent from here, so "Enhanced measurement" must be off in the
 * data stream: it would count them twice and send the address of every outside link, Google events included.
 *
 * Google always sends the first page view by itself when it starts, even with send_page_view set to false.
 * So it starts with the first page, once the person and the address are set, and that one is not sent again.
 */
export function createGoogleAnalytics(id: string, debug = false): UsageAnalytics {
  let allowed = false;
  let started = false;
  let profile: UsageProfile | null = null;

  const start = (page: Record<string, string>) => {
    started = true;
    gtag("consent", "default", {
      analytics_storage: "granted",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    });
    gtag("set", "user_properties", profile);
    gtag("set", page);
    gtag("js", new Date());
    gtag("config", id, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      // Even as false, its mere presence turns on DebugView.
      ...(debug && { debug_mode: true }),
    });
    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
    document.head.append(script);
  };

  return {
    available: true,
    allow(next) {
      (window as unknown as TagWindow)[`ga-disable-${id}`] = !next;
      if (!next && allowed) deleteCookies();
      allowed = next;
    },
    describe(next) {
      profile = next;
      if (allowed && started) gtag("set", "user_properties", profile);
    },
    page(path) {
      if (!allowed) return;
      // Without the query string. The title is the same in every language.
      const page = { page_location: window.location.origin + path, page_title: path.slice(1) || "home" };
      if (!started) return start(page);
      gtag("set", page);
      gtag("event", "page_view", page);
    },
    track(event, details) {
      if (allowed && started) gtag("event", event, details);
    },
  };
}

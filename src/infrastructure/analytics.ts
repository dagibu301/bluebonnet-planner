import type { UsageAnalytics } from "@/domain/analytics";
import { createGoogleAnalytics } from "./google-analytics";

const nothing = () => {};
const silent: UsageAnalytics = { available: false, allow: nothing, describe: nothing, page: nothing, track: nothing };

/** Next replaces this with its value when building, so it has to be written out in full. */
const id = process.env.NEXT_PUBLIC_GA_ID;

/** The only place that decides where usage statistics go. Without an ID, nothing is measured. */
export const analytics: UsageAnalytics = id ? createGoogleAnalytics(id, process.env.NODE_ENV === "development") : silent;

import "server-only";
import { createHash } from "node:crypto";
import { z } from "zod";
import type { ExternalCalendar, ExternalEvent } from "@/domain/external-calendar";

const AUTHORIZE = "https://accounts.google.com/o/oauth2/v2/auth";
const TOKEN = "https://oauth2.googleapis.com/token";
const REVOKE = "https://oauth2.googleapis.com/revoke";
const API = "https://www.googleapis.com/calendar/v3";
const TIMEOUT_MS = 15_000;
/** Limit per calendar, so a huge one can't block the page. */
const MAX_PAGES = 5;

/** Read-only: the app can't change anything in Google. */
export const SCOPES = [
  "https://www.googleapis.com/auth/calendar.calendarlist.readonly",
  "https://www.googleapis.com/auth/calendar.events.readonly",
];

/** Google only sends what is listed here. The privacy policy promises nothing else is read, so keep them in step. */
const CALENDAR_FIELDS = "nextPageToken,items(id,summary,summaryOverride,backgroundColor,selected,primary)";
const EVENT_FIELDS =
  "nextPageToken,items(id,status,eventType,summary,location,htmlLink,start(date,dateTime),end(date,dateTime),attendees(self,responseStatus))";

export interface GoogleApp {
  id: string;
  secret: string;
}

/** The grant is no longer valid: it was revoked in Google or it expired. */
export class PermissionLost extends Error {}

const hash = (text: string) => createHash("sha256").update(text).digest("base64url");

export function authorizeUrl(app: GoogleApp, redirectUri: string, state: string, verifier: string): string {
  const url = new URL(AUTHORIZE);
  url.search = new URLSearchParams({
    client_id: app.id,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: SCOPES.join(" "),
    state,
    code_challenge: hash(verifier),
    code_challenge_method: "S256",
    // Long-lived grant, to sync without asking again.
    access_type: "offline",
    prompt: "consent",
  }).toString();
  return url.toString();
}

const tokenSchema = z.object({
  access_token: z.string(),
  expires_in: z.number(),
  refresh_token: z.string().optional(),
  scope: z.string().optional(),
});

async function requestToken(app: GoogleApp, params: Record<string, string>) {
  const response = await fetch(TOKEN, {
    method: "POST",
    cache: "no-store",
    signal: AbortSignal.timeout(TIMEOUT_MS),
    body: new URLSearchParams({ client_id: app.id, client_secret: app.secret, ...params }),
  });
  const body: unknown = await response.json().catch(() => null);
  if (response.ok) return tokenSchema.parse(body);
  const error = z.object({ error: z.string() }).safeParse(body).data?.error ?? String(response.status);
  if (error === "invalid_grant") throw new PermissionLost(error);
  throw new Error(`Google rejected the request: ${error}`);
}

/** Short-lived tokens already requested, in memory. If the server restarts, they are requested again. */
const access = new Map<string, { token: Promise<string>; expires: number }>();

function remember(refreshToken: string, request: ReturnType<typeof requestToken>): Promise<string> {
  const key = hash(refreshToken);
  const entry = { token: request.then((t) => t.access_token), expires: Date.now() + 60_000 };
  access.set(key, entry);
  request.then(
    (t) => (entry.expires = Date.now() + (t.expires_in - 60) * 1000),
    () => access.delete(key),
  );
  return entry.token;
}

export async function exchangeCode(app: GoogleApp, code: string, verifier: string, redirectUri: string) {
  const token = await requestToken(app, {
    grant_type: "authorization_code", code, code_verifier: verifier, redirect_uri: redirectUri,
  });
  const granted = token.scope?.split(" ") ?? [];
  // Each permission can be unchecked on Google's screen.
  if (!token.refresh_token || !SCOPES.every((scope) => granted.includes(scope))) return null;
  return token.refresh_token;
}

function accessToken(app: GoogleApp, refreshToken: string): Promise<string> {
  const known = access.get(hash(refreshToken));
  if (known && known.expires > Date.now()) return known.token;
  return remember(refreshToken, requestToken(app, { grant_type: "refresh_token", refresh_token: refreshToken }));
}

async function get<T>(app: GoogleApp, refreshToken: string, path: string, params: Record<string, string>, schema: z.ZodType<T>): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    const response = await fetch(`${API}${path}?${new URLSearchParams(params)}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: { Authorization: `Bearer ${await accessToken(app, refreshToken)}` },
    });
    if (response.ok) return schema.parse(await response.json());
    // The short-lived token may have expired early: request another one, once.
    if (response.status === 401 && attempt === 0) {
      access.delete(hash(refreshToken));
      continue;
    }
    if (response.status === 401) throw new PermissionLost("401");
    throw new Error(`Google responded ${response.status}`);
  }
}

const calendarsPage = z.object({
  nextPageToken: z.string().optional(),
  items: z
    .array(
      z.object({
        id: z.string(),
        summary: z.string().optional(),
        summaryOverride: z.string().optional(),
        backgroundColor: z.string().regex(/^#[0-9a-f]{6}$/i).optional().catch(undefined),
        selected: z.boolean().optional(),
        primary: z.boolean().optional(),
      }),
    )
    .default([]),
});

export async function listCalendars(app: GoogleApp, refreshToken: string): Promise<ExternalCalendar[]> {
  const found: z.infer<typeof calendarsPage>["items"] = [];
  let pageToken: string | undefined;
  for (let page = 0; page < MAX_PAGES; page++) {
    const params = { maxResults: "250", fields: CALENDAR_FIELDS, ...(pageToken && { pageToken }) };
    const result = await get(app, refreshToken, "/users/me/calendarList", params, calendarsPage);
    found.push(...result.items);
    pageToken = result.nextPageToken;
    if (!pageToken) break;
  }
  return found
    .sort((a, b) => Number(b.primary ?? false) - Number(a.primary ?? false))
    .map((c) => ({
      id: c.id,
      name: c.summaryOverride ?? c.summary ?? c.id,
      color: c.backgroundColor ?? "#4a7bd0",
      shown: c.selected ?? false,
    }));
}

const moment = z.object({ date: z.string().optional(), dateTime: z.string().optional() });
const eventsPage = z.object({
  nextPageToken: z.string().optional(),
  items: z
    .array(
      z.object({
        id: z.string(),
        status: z.string().optional(),
        eventType: z.string().optional(),
        summary: z.string().optional(),
        location: z.string().optional(),
        htmlLink: z.string().optional(),
        start: moment.optional(),
        end: moment.optional(),
        attendees: z.array(z.object({ self: z.boolean().optional(), responseStatus: z.string().optional() })).optional(),
      }),
    )
    .default([]),
});

export async function listEvents(app: GoogleApp, refreshToken: string, calendarId: string, from: string, to: string): Promise<ExternalEvent[]> {
  const events: ExternalEvent[] = [];
  let pageToken: string | undefined;
  for (let page = 0; page < MAX_PAGES; page++) {
    const result = await get(
      app,
      refreshToken,
      `/calendars/${encodeURIComponent(calendarId)}/events`,
      // singleEvents: Google expands the recurrences for us.
      // maxAttendees: only the person connected, to know whether they declined.
      { timeMin: from, timeMax: to, singleEvents: "true", maxResults: "2500", maxAttendees: "1", fields: EVENT_FIELDS, ...(pageToken && { pageToken }) },
      eventsPage,
    );
    for (const item of result.items) {
      const start = item.start?.date ?? item.start?.dateTime;
      const end = item.end?.date ?? item.end?.dateTime;
      const declined = item.attendees?.some((a) => a.self && a.responseStatus === "declined");
      // Declined events and "working from home" are not plans.
      if (!start || !end || item.status === "cancelled" || declined || item.eventType === "workingLocation") continue;
      events.push({
        id: item.id,
        calendarId,
        title: item.summary?.trim() ?? "",
        location: item.location?.trim() ?? "",
        url: item.htmlLink?.startsWith("https://") ? item.htmlLink : "",
        allDay: item.start?.date !== undefined,
        start,
        end,
      });
    }
    pageToken = result.nextPageToken;
    if (!pageToken) break;
  }
  return events;
}

/** Revokes the grant in Google too. If that fails, it is still forgotten here. */
export async function revoke(refreshToken: string): Promise<void> {
  access.delete(hash(refreshToken));
  await fetch(REVOKE, {
    method: "POST",
    cache: "no-store",
    signal: AbortSignal.timeout(TIMEOUT_MS),
    body: new URLSearchParams({ token: refreshToken }),
  }).catch(() => {});
}

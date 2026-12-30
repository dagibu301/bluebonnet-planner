import type { NextRequest } from "next/server";
import { z } from "zod";
import { listEvents, PermissionLost } from "@/infrastructure/google-calendar/server/google";
import { json, withConnection } from "@/infrastructure/google-calendar/server/handler";
import { isOwnPage } from "@/infrastructure/google-calendar/server/session";

const query = z.object({
  calendars: z.array(z.string().min(1)).max(50),
  from: z.iso.datetime(),
  to: z.iso.datetime(),
});

/** POST so calendar names, which are usually emails, don't end up in URLs. */
export async function POST(request: NextRequest) {
  if (!isOwnPage(request)) return json({ error: "forbidden" }, 403);
  const parsed = query.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return json({ error: "invalid" }, 400);
  const { calendars, from, to } = parsed.data;
  return withConnection(request, async (app, refreshToken) => {
    const results = await Promise.allSettled(calendars.map((id) => listEvents(app, refreshToken, id, from, to)));
    const lost = results.find((r) => r.status === "rejected" && r.reason instanceof PermissionLost);
    if (lost?.status === "rejected") throw lost.reason;
    const failed = calendars.filter((_, i) => results[i].status === "rejected");
    // One failure doesn't hide the others; if they all fail, it's Google.
    if (failed.length > 0 && failed.length === calendars.length) throw new Error("no calendar responded");
    return {
      status: "connected",
      failed,
      events: results.flatMap((r) => (r.status === "fulfilled" ? r.value : [])),
    };
  });
}

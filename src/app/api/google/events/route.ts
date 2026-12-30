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

/** POST para que los nombres de calendario, que suelen ser correos, no queden en las direcciones. */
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
    // Uno que falla no tapa a los demás; si fallan todos, es Google.
    if (failed.length > 0 && failed.length === calendars.length) throw new Error("ningún calendario respondió");
    return {
      status: "connected",
      failed,
      events: results.flatMap((r) => (r.status === "fulfilled" ? r.value : [])),
    };
  });
}

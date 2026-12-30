import type { NextRequest } from "next/server";
import { listCalendars } from "@/infrastructure/google-calendar/server/google";
import { withConnection } from "@/infrastructure/google-calendar/server/handler";

export async function GET(request: NextRequest) {
  return withConnection(request, async (app, refreshToken) => ({
    status: "connected",
    calendars: await listCalendars(app, refreshToken),
  }));
}

import type { NextRequest } from "next/server";
import { googleApp } from "@/infrastructure/google-calendar/server/config";
import { revoke } from "@/infrastructure/google-calendar/server/google";
import { json } from "@/infrastructure/google-calendar/server/handler";
import { clearSession, isOwnPage, readSession } from "@/infrastructure/google-calendar/server/session";

export async function POST(request: NextRequest) {
  if (!isOwnPage(request)) return json({ error: "forbidden" }, 403);
  const app = googleApp();
  const session = app && readSession(request, app.secret);
  if (session) await revoke(session.refreshToken);
  const response = json({ status: "disconnected" });
  clearSession(response);
  return response;
}

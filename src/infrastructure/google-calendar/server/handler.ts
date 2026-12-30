import "server-only";
import { connection, NextResponse, type NextRequest } from "next/server";
import { googleApp } from "./config";
import { PermissionLost, type GoogleApp } from "./google";
import { clearSession, readSession, writeSession } from "./session";

const PRIVATE = { headers: { "Cache-Control": "no-store" } };
export const json = (body: unknown, status = 200) => NextResponse.json(body, { ...PRIVATE, status });

/** Shared by the routes that need a connection: handles missing, expired, and Google being down. */
export async function withConnection(
  request: NextRequest,
  answer: (app: GoogleApp, refreshToken: string) => Promise<unknown>,
): Promise<NextResponse> {
  // Answer on every request: without this, Next would freeze the build-time response.
  await connection();
  const app = googleApp();
  if (!app) return json({ status: "unavailable" });
  const session = readSession(request, app.secret);
  if (!session) return json({ status: "disconnected" });
  try {
    const response = json(await answer(app, session.refreshToken));
    writeSession(request, response, session, app.secret);
    return response;
  } catch (error) {
    if (error instanceof PermissionLost) {
      const response = json({ status: "expired" });
      clearSession(response);
      return response;
    }
    console.error("Google Calendar:", error instanceof Error ? error.message : error);
    return json({ error: "unreachable" }, 502);
  }
}

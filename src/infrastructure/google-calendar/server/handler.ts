import "server-only";
import { connection, NextResponse, type NextRequest } from "next/server";
import { googleApp } from "./config";
import { PermissionLost, type GoogleApp } from "./google";
import { clearSession, readSession, writeSession } from "./session";

const PRIVATE = { headers: { "Cache-Control": "no-store" } };
export const json = (body: unknown, status = 200) => NextResponse.json(body, { ...PRIVATE, status });

/** Lo común a las rutas que necesitan una conexión: sin ella, vencida o con Google caído. */
export async function withConnection(
  request: NextRequest,
  answer: (app: GoogleApp, refreshToken: string) => Promise<unknown>,
): Promise<NextResponse> {
  // Responde en cada visita: sin esto, Next dejaría fija la respuesta del momento de compilar.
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

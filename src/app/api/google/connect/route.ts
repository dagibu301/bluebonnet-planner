import { randomBytes } from "node:crypto";
import { connection, NextResponse, type NextRequest } from "next/server";
import { googleApp } from "@/infrastructure/google-calendar/server/config";
import { authorizeUrl } from "@/infrastructure/google-calendar/server/google";
import { originOf, writeFlow } from "@/infrastructure/google-calendar/server/session";

/** El botón "Connect Google Calendar" llega aquí y sigue a la página de permisos de Google. */
export async function GET(request: NextRequest) {
  await connection();
  const app = googleApp();
  const origin = originOf(request);
  if (!app) return NextResponse.redirect(`${origin}/settings`);
  const flow = { state: randomBytes(24).toString("base64url"), verifier: randomBytes(48).toString("base64url") };
  const response = NextResponse.redirect(
    authorizeUrl(app, `${origin}/api/google/callback`, flow.state, flow.verifier),
  );
  writeFlow(request, response, flow, app.secret);
  return response;
}

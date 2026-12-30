import { connection, NextResponse, type NextRequest } from "next/server";
import { googleApp } from "@/infrastructure/google-calendar/server/config";
import { exchangeCode } from "@/infrastructure/google-calendar/server/google";
import { clearFlow, originOf, readFlow, writeSession } from "@/infrastructure/google-calendar/server/session";

/** Google devuelve aquí a la persona, con un código que se cambia por el permiso. */
export async function GET(request: NextRequest) {
  await connection();
  const app = googleApp();
  const origin = originOf(request);
  const params = request.nextUrl.searchParams;
  const back = (result: "connected" | "denied" | "partial" | "failed") => {
    const response = NextResponse.redirect(`${origin}/settings?google=${result}`);
    clearFlow(response);
    return response;
  };

  if (!app) return back("failed");
  const flow = readFlow(request, app.secret);
  // Sin esto, otra página podría conectarte a una cuenta que no es la tuya.
  if (!flow || params.get("state") !== flow.state) return back("failed");
  const code = params.get("code");
  if (!code) return back(params.get("error") === "access_denied" ? "denied" : "failed");
  try {
    const refreshToken = await exchangeCode(app, code, flow.verifier, `${origin}/api/google/callback`);
    if (!refreshToken) return back("partial");
    const response = back("connected");
    writeSession(request, response, { refreshToken }, app.secret);
    return response;
  } catch (error) {
    console.error("Google Calendar:", error instanceof Error ? error.message : error);
    return back("failed");
  }
}

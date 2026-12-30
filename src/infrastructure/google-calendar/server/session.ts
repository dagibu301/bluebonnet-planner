import "server-only";
import { createCipheriv, createDecipheriv, hkdfSync, randomBytes } from "node:crypto";
import type { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

/**
 * El permiso de Google vive cifrado en una cookie que solo lee el servidor.
 * Así no hace falta base de datos y cada navegador tiene su propia conexión.
 */
const SESSION = "google_session";
const FLOW = "google_flow";
const PATH = "/api/google";
const FLOW_MINUTES = 10;
/** Lo máximo que aceptan los navegadores. Se renueva con el uso. */
const SESSION_DAYS = 400;

const sessionSchema = z.object({ refreshToken: z.string() });
export type Session = z.infer<typeof sessionSchema>;
const flowSchema = z.object({ state: z.string(), verifier: z.string(), expires: z.number() });
type Flow = z.infer<typeof flowSchema>;

const keyFor = (secret: string, use: string) =>
  Buffer.from(hkdfSync("sha256", secret, "bluebonnet", use, 32));

function seal(value: unknown, secret: string, use: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", keyFor(secret, use), iv);
  const body = Buffer.concat([cipher.update(JSON.stringify(value), "utf8"), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), body]).toString("base64url");
}

function unseal<T>(text: string | undefined, secret: string, use: string, schema: z.ZodType<T>): T | null {
  if (!text) return null;
  try {
    const data = Buffer.from(text, "base64url");
    const decipher = createDecipheriv("aes-256-gcm", keyFor(secret, use), data.subarray(0, 12), { authTagLength: 16 });
    decipher.setAuthTag(data.subarray(12, 28));
    const body = Buffer.concat([decipher.update(data.subarray(28)), decipher.final()]);
    return schema.parse(JSON.parse(body.toString("utf8")));
  } catch {
    // Alterada, o cifrada con otra clave: es como no tenerla.
    return null;
  }
}

const secure = (request: NextRequest) => originOf(request).startsWith("https:");

/** La dirección con la que se abrió la app, también detrás de un proxy. */
export function originOf(request: NextRequest): string {
  const protocol = request.headers.get("x-forwarded-proto")?.split(",")[0] ?? request.nextUrl.protocol.replace(":", "");
  return `${protocol}://${request.headers.get("host") ?? request.nextUrl.host}`;
}

/** Otra página, aunque sea otro programa en tu localhost, no puede usar tu conexión. */
export const isOwnPage = (request: NextRequest) => request.headers.get("origin") === originOf(request);

export const readSession = (request: NextRequest, secret: string) =>
  unseal(request.cookies.get(SESSION)?.value, secret, "session", sessionSchema);

export function writeSession(request: NextRequest, response: NextResponse, session: Session, secret: string) {
  response.cookies.set(SESSION, seal(session, secret, "session"), {
    httpOnly: true, sameSite: "strict", secure: secure(request), path: PATH, maxAge: SESSION_DAYS * 86_400,
  });
}

export const clearSession = (response: NextResponse) =>
  response.cookies.set(SESSION, "", { httpOnly: true, sameSite: "strict", path: PATH, maxAge: 0 });

export function writeFlow(request: NextRequest, response: NextResponse, flow: Omit<Flow, "expires">, secret: string) {
  const value = { ...flow, expires: Date.now() + FLOW_MINUTES * 60_000 };
  // "lax" porque vuelve desde la página de Google.
  response.cookies.set(FLOW, seal(value, secret, "flow"), {
    httpOnly: true, sameSite: "lax", secure: secure(request), path: PATH, maxAge: FLOW_MINUTES * 60,
  });
}

export function readFlow(request: NextRequest, secret: string): Flow | null {
  const flow = unseal(request.cookies.get(FLOW)?.value, secret, "flow", flowSchema);
  return flow && flow.expires > Date.now() ? flow : null;
}

export const clearFlow = (response: NextResponse) =>
  response.cookies.set(FLOW, "", { httpOnly: true, sameSite: "lax", path: PATH, maxAge: 0 });

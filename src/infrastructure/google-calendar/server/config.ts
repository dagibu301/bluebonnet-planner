import "server-only";

/** Registro de la app en Google. Es de quien la instala; quien la usa solo ve un botón. */
export function googleApp(): { id: string; secret: string } | null {
  const id = process.env.GOOGLE_CLIENT_ID?.trim();
  const secret = process.env.GOOGLE_CLIENT_SECRET?.trim();
  return id && secret ? { id, secret } : null;
}

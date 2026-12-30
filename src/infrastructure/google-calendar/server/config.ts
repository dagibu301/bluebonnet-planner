import "server-only";

/** The app's registration with Google. It belongs to whoever hosts the app; users only see a button. */
export function googleApp(): { id: string; secret: string } | null {
  const id = process.env.GOOGLE_CLIENT_ID?.trim();
  const secret = process.env.GOOGLE_CLIENT_SECRET?.trim();
  return id && secret ? { id, secret } : null;
}

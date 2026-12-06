import crypto from "crypto";
import { cookies } from "next/headers";

export const SESSION_COOKIE_NAME = "balehaus_admin_session";
const DEFAULT_ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "admin1234";
const SESSION_SECRET =
  process.env.ADMIN_SESSION_SECRET || "balehaus-local-showcase-secret-key";

function signToken(payload: string): string {
  const sig = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(payload)
    .digest("hex");
  return `${payload}.${sig}`;
}

function verifyToken(token: string): boolean {
  const lastDot = token.lastIndexOf(".");
  if (lastDot === -1) return false;
  const payload = token.slice(0, lastDot);
  const expected = signToken(payload);
  if (token.length !== expected.length) return false;
  return crypto.timingSafeEqual(Buffer.from(token), Buffer.from(expected));
}

export function verifyAdminPassword(password: string): boolean {
  return password === DEFAULT_ADMIN_PASSWORD;
}

export function createSessionToken(): string {
  const timestamp = Date.now().toString();
  return signToken(`admin:${timestamp}`);
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const cookie = cookieStore.get(SESSION_COOKIE_NAME);
  if (!cookie?.value) return false;
  return verifyToken(cookie.value);
}

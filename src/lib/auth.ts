import crypto from "crypto";
import { cookies } from "next/headers";
import { query } from "./db";

const COOKIE_NAME = "salvia_session";

function getSecret(): string {
  return process.env.AUTH_SECRET || "salvia-default-dev-secret-change-me";
}

export function hashPin(pin: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(pin, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPin(pin: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(":");
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(pin, salt, 64);
  const keyBuf = Buffer.from(keyHex, "hex");
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

export function createSessionToken(): string {
  const payload = Buffer.from(
    JSON.stringify({ auth: true, iat: Date.now() })
  ).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSecret())
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string | undefined): boolean {
  if (!token) return false;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return false;
  const expectedSig = crypto
    .createHmac("sha256", getSecret())
    .update(payload)
    .digest("base64url");
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(sigBuf, expectedBuf);
}

export async function isPinEnabled(): Promise<boolean> {
  const res = await query<{ value: string }>(
    `SELECT value FROM app_settings WHERE key = 'pin_enabled'`
  );
  return res.rows[0]?.value === "true";
}

export async function isAuthenticated(): Promise<boolean> {
  const pinEnabled = await isPinEnabled();
  if (!pinEnabled) return true;
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export { COOKIE_NAME };

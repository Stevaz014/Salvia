import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import {
  COOKIE_NAME,
  createSessionToken,
  isAuthenticated,
  isPinEnabled,
  verifyPin,
} from "@/lib/auth";

export async function GET() {
  const pinEnabled = await isPinEnabled();
  const authenticated = await isAuthenticated();
  const nameRes = await query<{ value: string }>(
    `SELECT value FROM app_settings WHERE key = 'user_name'`
  );
  return NextResponse.json({
    pinEnabled,
    authenticated,
    userName: nameRes.rows[0]?.value || "",
  });
}

export async function POST(req: NextRequest) {
  const body = (await req.json()) as { action?: string; pin?: string };

  if (body.action === "logout") {
    const res = NextResponse.json({ ok: true });
    res.cookies.delete(COOKIE_NAME);
    return res;
  }

  const pinEnabled = await isPinEnabled();
  if (!pinEnabled) {
    return NextResponse.json({ ok: true });
  }

  const pinRes = await query<{ value: string }>(
    `SELECT value FROM app_settings WHERE key = 'pin_hash'`
  );
  const storedHash = pinRes.rows[0]?.value || "";

  if (!body.pin || !verifyPin(body.pin, storedHash)) {
    return NextResponse.json({ error: "PIN o password non validi" }, { status: 401 });
  }

  const token = createSessionToken();
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return res;
}

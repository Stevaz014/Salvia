import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/api-auth";
import { query } from "@/lib/db";
import { COOKIE_NAME, createSessionToken, hashPin } from "@/lib/auth";

export async function GET() {
  const unauth = await requireAuth();
  if (unauth) return unauth;

  const res = await query<{ key: string; value: string }>(
    `SELECT key, value FROM app_settings`
  );
  const map = new Map(res.rows.map((r) => [r.key, r.value]));

  return NextResponse.json({
    telegram_enabled: map.get("telegram_enabled") === "true",
    telegram_bot_token: map.get("telegram_bot_token") || "",
    telegram_chat_id: map.get("telegram_chat_id") || "",
    pin_enabled: map.get("pin_enabled") === "true",
    user_name: map.get("user_name") || "",
  });
}

export async function PUT(req: NextRequest) {
  const unauth = await requireAuth();
  if (unauth) return unauth;

  const body = (await req.json()) as {
    telegram_enabled?: boolean;
    telegram_bot_token?: string;
    telegram_chat_id?: string;
    pin_enabled?: boolean;
    new_pin?: string;
    user_name?: string;
  };

  const updates: Array<[string, string]> = [];

  if (body.telegram_enabled !== undefined) {
    updates.push(["telegram_enabled", String(Boolean(body.telegram_enabled))]);
  }
  if (body.telegram_bot_token !== undefined) {
    updates.push(["telegram_bot_token", body.telegram_bot_token.trim()]);
  }
  if (body.telegram_chat_id !== undefined) {
    updates.push(["telegram_chat_id", body.telegram_chat_id.trim()]);
  }
  if (body.user_name !== undefined) {
    updates.push(["user_name", body.user_name.trim()]);
  }

  let issueSession = false;
  if (body.pin_enabled !== undefined) {
    if (body.pin_enabled) {
      if (body.new_pin && body.new_pin.trim().length >= 4) {
        updates.push(["pin_hash", hashPin(body.new_pin.trim())]);
        updates.push(["pin_enabled", "true"]);
        issueSession = true;
      } else {
        const existing = await query<{ value: string }>(
          `SELECT value FROM app_settings WHERE key = 'pin_hash'`
        );
        if (!existing.rows[0]?.value) {
          return NextResponse.json(
            { error: "Inserisci un PIN di almeno 4 caratteri per attivare il blocco" },
            { status: 400 }
          );
        }
        updates.push(["pin_enabled", "true"]);
      }
    } else {
      updates.push(["pin_enabled", "false"]);
    }
  } else if (body.new_pin && body.new_pin.trim().length >= 4) {
    updates.push(["pin_hash", hashPin(body.new_pin.trim())]);
  }

  for (const [key, value] of updates) {
    await query(
      `INSERT INTO app_settings (key, value, updated_at)
       VALUES ($1, $2, NOW())
       ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`,
      [key, value]
    );
  }

  const res = NextResponse.json({ ok: true });
  if (issueSession) {
    res.cookies.set(COOKIE_NAME, createSessionToken(), {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
  }
  return res;
}

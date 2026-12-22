import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/api-auth";
import { sendTelegramMessage } from "@/lib/telegram";

export async function POST(req: NextRequest) {
  const unauth = await requireAuth();
  if (unauth) return unauth;

  const body = (await req.json().catch(() => ({}))) as {
    botToken?: string;
    chatId?: string;
  };

  const result = await sendTelegramMessage(
    "🌿 <b>Salvia</b>\n\nCollegamento Telegram attivo! Riceverai qui i promemoria per le tue terapie e i controlli medici.",
    {
      botToken: body.botToken?.trim() || undefined,
      chatId: body.chatId?.trim() || undefined,
    }
  );

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  return NextResponse.json({ ok: true });
}

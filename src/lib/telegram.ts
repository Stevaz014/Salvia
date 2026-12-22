import { query } from "./db";

export interface TelegramConfig {
  enabled: boolean;
  botToken: string;
  chatId: string;
}

export async function getTelegramConfig(): Promise<TelegramConfig> {
  const res = await query<{ key: string; value: string }>(
    `SELECT key, value FROM app_settings WHERE key IN ('telegram_enabled', 'telegram_bot_token', 'telegram_chat_id')`
  );
  const map = new Map(res.rows.map((r) => [r.key, r.value]));
  return {
    enabled: map.get("telegram_enabled") === "true",
    botToken: (map.get("telegram_bot_token") || "").trim(),
    chatId: (map.get("telegram_chat_id") || "").trim(),
  };
}

export async function sendTelegramMessage(
  text: string,
  overrideConfig?: Partial<TelegramConfig>
): Promise<{ ok: boolean; error?: string }> {
  const config = await getTelegramConfig();
  const botToken = overrideConfig?.botToken ?? config.botToken;
  const chatId = overrideConfig?.chatId ?? config.chatId;

  if (!botToken || !chatId) {
    return { ok: false, error: "Bot Token o Chat ID mancanti." };
  }

  try {
    const res = await fetch(
      `https://api.telegram.org/bot${encodeURIComponent(botToken)}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text,
          parse_mode: "HTML",
        }),
      }
    );

    const data = (await res.json()) as { ok?: boolean; description?: string };
    if (!res.ok || !data.ok) {
      return {
        ok: false,
        error: data.description || `Errore HTTP ${res.status}`,
      };
    }
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Errore di rete verso Telegram",
    };
  }
}

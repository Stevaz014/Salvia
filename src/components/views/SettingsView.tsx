"use client";

import { useEffect, useState } from "react";
import { Lock, Send, Settings, User } from "lucide-react";

export function SettingsView() {
  const [loading, setLoading] = useState(true);
  const [userName, setUserName] = useState("");
  const [telegramEnabled, setTelegramEnabled] = useState(false);
  const [botToken, setBotToken] = useState("");
  const [chatId, setChatId] = useState("");
  const [pinEnabled, setPinEnabled] = useState(false);
  const [newPin, setNewPin] = useState("");

  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(
    null
  );

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/settings");
        if (res.ok) {
          const json = (await res.json()) as {
            user_name: string;
            telegram_enabled: boolean;
            telegram_bot_token: string;
            telegram_chat_id: string;
            pin_enabled: boolean;
          };
          setUserName(json.user_name);
          setTelegramEnabled(json.telegram_enabled);
          setBotToken(json.telegram_bot_token);
          setChatId(json.telegram_chat_id);
          setPinEnabled(json.pin_enabled);
        }
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_name: userName,
          telegram_enabled: telegramEnabled,
          telegram_bot_token: botToken,
          telegram_chat_id: chatId,
          pin_enabled: pinEnabled,
          new_pin: newPin || undefined,
        }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setFeedback({ ok: false, msg: json.error || "Errore nel salvataggio" });
      } else {
        setNewPin("");
        setFeedback({ ok: true, msg: "Impostazioni salvate con successo." });
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleTestTelegram() {
    setTesting(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/telegram/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ botToken, chatId }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setFeedback({
          ok: false,
          msg: json.error || "Invio di test fallito.",
        });
      } else {
        setFeedback({
          ok: true,
          msg: "Messaggio di test inviato su Telegram!",
        });
      }
    } finally {
      setTesting(false);
    }
  }

  if (loading) {
    return <p className="text-sm text-[#5a6e61]">Caricamento impostazioni...</p>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-[#1f2f25]">Impostazioni</h2>
        <p className="text-sm text-[#5a6e61]">
          Configura il bot Telegram per i promemoria e la protezione con PIN.
        </p>
      </div>

      {feedback && (
        <div
          className={`rounded-xl border p-3 text-sm ${
            feedback.ok
              ? "border-[#bfd4c4] bg-[#e8efe9] text-[#2f4538]"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {feedback.msg}
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* Profile */}
        <div className="rounded-2xl border border-[#d5e0d7] bg-white p-5 shadow-xs space-y-3">
          <h3 className="flex items-center gap-2 text-base font-semibold text-[#1f2f25]">
            <User className="h-4 w-4 text-[#5e826b]" />
            Profilo personale
          </h3>
          <div>
            <label className="block text-xs font-medium text-[#5a6e61]">
              Il tuo nome (opzionale, mostrato nella home)
            </label>
            <input
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              placeholder="Es. Giulia"
              className="mt-1 w-full max-w-sm rounded-xl border border-[#d5e0d7] px-3 py-2 text-sm focus:border-[#5e826b] focus:outline-none"
            />
          </div>
        </div>

        {/* Telegram */}
        <div className="rounded-2xl border border-[#d5e0d7] bg-white p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-base font-semibold text-[#1f2f25]">
              <Send className="h-4 w-4 text-[#5e826b]" />
              Notifiche Telegram
            </h3>
            <label className="inline-flex items-center gap-2 text-sm font-medium text-[#1f2f25]">
              <input
                type="checkbox"
                checked={telegramEnabled}
                onChange={(e) => setTelegramEnabled(e.target.checked)}
                className="h-4 w-4 accent-[#5e826b]"
              />
              Attiva notifiche
            </label>
          </div>

          <div className="rounded-xl bg-[#f4f7f4] p-3 text-xs text-[#5a6e61] space-y-1">
            <p>
              <strong>Come ottenere i dati:</strong> crea un bot su Telegram con{" "}
              <code>@BotFather</code> per avere il <strong>Bot Token</strong>, poi
              scrivi un messaggio al tuo bot e usa <code>@userinfobot</code> (o
              l&apos;API <code>getUpdates</code>) per ricavare il tuo{" "}
              <strong>Chat ID</strong>.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#5a6e61]">
                Bot Token
              </label>
              <input
                type="password"
                value={botToken}
                onChange={(e) => setBotToken(e.target.value)}
                placeholder="123456789:ABCdef..."
                className="mt-1 w-full rounded-xl border border-[#d5e0d7] px-3 py-2 text-sm focus:border-[#5e826b] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5a6e61]">
                Chat ID
              </label>
              <input
                value={chatId}
                onChange={(e) => setChatId(e.target.value)}
                placeholder="Es. 123456789"
                className="mt-1 w-full rounded-xl border border-[#d5e0d7] px-3 py-2 text-sm focus:border-[#5e826b] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <button
              type="button"
              disabled={testing || !botToken || !chatId}
              onClick={() => void handleTestTelegram()}
              className="inline-flex items-center gap-2 rounded-xl border border-[#5e826b] px-3.5 py-2 text-xs font-semibold text-[#5e826b] transition hover:bg-[#5e826b] hover:text-white disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
              {testing ? "Invio in corso..." : "Invia messaggio di test"}
            </button>
          </div>
        </div>

        {/* Privacy / PIN */}
        <div className="rounded-2xl border border-[#d5e0d7] bg-white p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-base font-semibold text-[#1f2f25]">
              <Lock className="h-4 w-4 text-[#5e826b]" />
              Privacy e accesso con PIN
            </h3>
            <label className="inline-flex items-center gap-2 text-sm font-medium text-[#1f2f25]">
              <input
                type="checkbox"
                checked={pinEnabled}
                onChange={(e) => setPinEnabled(e.target.checked)}
                className="h-4 w-4 accent-[#5e826b]"
              />
              Richiedi PIN all&apos;avvio
            </label>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#5a6e61]">
              {pinEnabled
                ? "Imposta o modifica PIN / password (min. 4 caratteri)"
                : "Imposta un PIN (min. 4 caratteri) prima di attivare il blocco"}
            </label>
            <input
              type="password"
              value={newPin}
              onChange={(e) => setNewPin(e.target.value)}
              placeholder="Lascia vuoto per mantenere il PIN attuale"
              className="mt-1 w-full max-w-sm rounded-xl border border-[#d5e0d7] px-3 py-2 text-sm focus:border-[#5e826b] focus:outline-none"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-[#5e826b] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#4b6b57] disabled:opacity-60"
          >
            <Settings className="h-4 w-4" />
            {saving ? "Salvataggio..." : "Salva impostazioni"}
          </button>
        </div>
      </form>
    </div>
  );
}

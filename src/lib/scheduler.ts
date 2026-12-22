import { query } from "./db";
import { getTelegramConfig, sendTelegramMessage } from "./telegram";

declare global {
  // eslint-disable-next-line no-var
  var __salviaSchedulerStarted: boolean | undefined;
}

function getLocalDateTimeParts(tz: string): { date: string; time: string; nowMs: number } {
  const now = new Date();
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(now);

  const get = (type: string) => parts.find((p) => p.type === type)?.value || "00";
  const date = `${get("year")}-${get("month")}-${get("day")}`;
  const hour = get("hour") === "24" ? "00" : get("hour");
  const time = `${hour}:${get("minute")}`;
  return { date, time, nowMs: now.getTime() };
}

async function tryMarkNotification(key: string, details: string): Promise<boolean> {
  const res = await query<{ id: number }>(
    `INSERT INTO notification_logs (notification_key, details)
     VALUES ($1, $2)
     ON CONFLICT (notification_key) DO NOTHING
     RETURNING id`,
    [key, details]
  );
  return res.rows.length > 0;
}

export async function runSchedulerTick(): Promise<void> {
  try {
    const config = await getTelegramConfig();
    if (!config.enabled || !config.botToken || !config.chatId) {
      return;
    }

    const tz = process.env.TZ || "Europe/Rome";
    const { date, time, nowMs } = getLocalDateTimeParts(tz);

    // 1. Check active scheduled medications matching current HH:MM
    const medsRes = await query<{
      id: number;
      name: string;
      dosage: string;
      times_json: string;
      notes: string;
    }>(
      `SELECT id, name, dosage, times_json, notes
       FROM medications
       WHERE active = TRUE AND as_needed = FALSE AND notify_telegram = TRUE`
    );

    for (const med of medsRes.rows) {
      let times: string[] = [];
      try {
        times = JSON.parse(med.times_json) as string[];
      } catch {
        times = [];
      }

      if (times.includes(time)) {
        const key = `med:${med.id}:${date}:${time}`;
        const claimed = await tryMarkNotification(key, `${med.name} (${time})`);
        if (claimed) {
          const dosageLine = med.dosage ? `\nDosaggio: <b>${med.dosage}</b>` : "";
          const notesLine = med.notes ? `\nNote: ${med.notes}` : "";
          await sendTelegramMessage(
            `🌿 <b>Salvia — Promemoria Terapia</b>\n\nÈ il momento di prendere: <b>${med.name}</b>${dosageLine}\nOrario: ${time}${notesLine}`
          );
        }
      }
    }

    // 2. Check upcoming appointments
    const apptsRes = await query<{
      id: number;
      title: string;
      category: string;
      appointment_date: string;
      appointment_time: string;
      doctor: string;
      location: string;
      notify_hours_before: number;
    }>(
      `SELECT id, title, category, appointment_date::text AS appointment_date,
              appointment_time, doctor, location, notify_hours_before
       FROM appointments
       WHERE notify_telegram = TRUE
         AND appointment_date >= CURRENT_DATE - INTERVAL '1 day'`
    );

    for (const appt of apptsRes.rows) {
      const apptIso = `${appt.appointment_date}T${appt.appointment_time || "09:00"}:00`;
      const apptDate = new Date(apptIso);
      if (Number.isNaN(apptDate.getTime())) continue;

      const notifyBeforeMs = (appt.notify_hours_before || 24) * 3600 * 1000;
      const diffMs = apptDate.getTime() - nowMs;

      // Trigger if we are within the notification window and before the appointment
      if (diffMs > 0 && diffMs <= notifyBeforeMs) {
        const key = `appt:${appt.id}:${appt.notify_hours_before}`;
        const claimed = await tryMarkNotification(key, appt.title);
        if (claimed) {
          const doctorLine = appt.doctor ? `\nMedico: ${appt.doctor}` : "";
          const locLine = appt.location ? `\nLuogo: ${appt.location}` : "";
          await sendTelegramMessage(
            `📅 <b>Salvia — Promemoria Controllo</b>\n\n<b>${appt.title}</b> (${appt.category})\nData: <b>${appt.appointment_date}</b> alle <b>${appt.appointment_time}</b>${doctorLine}${locLine}`
          );
        }
      }
    }
  } catch (err) {
    console.error("[Salvia Scheduler] Errore:", err);
  }
}

export function startScheduler(): void {
  if (global.__salviaSchedulerStarted) return;
  global.__salviaSchedulerStarted = true;

  // Run first check after 15 seconds, then every 60 seconds
  setTimeout(() => {
    void runSchedulerTick();
  }, 15_000);

  setInterval(() => {
    void runSchedulerTick();
  }, 60_000);
}

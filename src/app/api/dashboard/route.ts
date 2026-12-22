import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/api-auth";
import { query } from "@/lib/db";
import { getTelegramConfig } from "@/lib/telegram";

function getTodayDateString(): string {
  const tz = process.env.TZ || "Europe/Rome";
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export async function GET() {
  const unauth = await requireAuth();
  if (unauth) return unauth;

  const today = getTodayDateString();
  const currentMonth = today.slice(0, 7);

  const [medsRes, logsRes, apptsRes, expensesRes, symptomRes, telegram, userRes] =
    await Promise.all([
      query<{
        id: number;
        name: string;
        dosage: string;
        category: string;
        times_json: string;
        as_needed: boolean;
        notify_telegram: boolean;
        notes: string;
      }>(
        `SELECT id, name, dosage, category, times_json, as_needed, notify_telegram, notes
         FROM medications WHERE active = TRUE ORDER BY as_needed ASC, id ASC`
      ),
      query<{ medication_id: number; scheduled_time: string }>(
        `SELECT medication_id, scheduled_time FROM medication_logs WHERE log_date = $1`,
        [today]
      ),
      query<{
        id: number;
        title: string;
        category: string;
        appointment_date: string;
        appointment_time: string;
        doctor: string;
        location: string;
      }>(
        `SELECT id, title, category, appointment_date::text AS appointment_date,
                appointment_time, doctor, location
         FROM appointments
         WHERE appointment_date >= $1
         ORDER BY appointment_date ASC, appointment_time ASC
         LIMIT 5`,
        [today]
      ),
      query<{ total: string; count: string }>(
        `SELECT COALESCE(SUM(amount), 0)::text AS total, COUNT(*)::text AS count
         FROM expenses
         WHERE to_char(expense_date, 'YYYY-MM') = $1`,
        [currentMonth]
      ),
      query<{ pain_level: number; energy_level: number; notes: string }>(
        `SELECT pain_level, energy_level, notes FROM symptom_logs WHERE log_date = $1`,
        [today]
      ),
      getTelegramConfig(),
      query<{ value: string }>(`SELECT value FROM app_settings WHERE key = 'user_name'`),
    ]);

  return NextResponse.json({
    today,
    userName: userRes.rows[0]?.value || "",
    medications: medsRes.rows.map((m) => ({
      ...m,
      times: (() => {
        try {
          return JSON.parse(m.times_json) as string[];
        } catch {
          return [];
        }
      })(),
    })),
    takenLogs: logsRes.rows,
    upcomingAppointments: apptsRes.rows,
    monthlyExpenses: {
      total: Number(expensesRes.rows[0]?.total ?? 0),
      count: Number(expensesRes.rows[0]?.count ?? 0),
    },
    todaySymptom: symptomRes.rows[0] || null,
    telegramConfigured: Boolean(
      telegram.enabled && telegram.botToken && telegram.chatId
    ),
  });
}

export async function POST(req: NextRequest) {
  const unauth = await requireAuth();
  if (unauth) return unauth;

  const body = (await req.json()) as {
    pain_level?: number;
    energy_level?: number;
    notes?: string;
    log_date?: string;
  };
  const date = body.log_date || getTodayDateString();
  const pain = Math.min(10, Math.max(0, Number(body.pain_level ?? 0)));
  const energy = Math.min(10, Math.max(1, Number(body.energy_level ?? 5)));
  const notes = (body.notes || "").trim();

  await query(
    `INSERT INTO symptom_logs (log_date, pain_level, energy_level, notes)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (log_date) DO UPDATE
     SET pain_level = EXCLUDED.pain_level,
         energy_level = EXCLUDED.energy_level,
         notes = EXCLUDED.notes`,
    [date, pain, energy, notes]
  );

  return NextResponse.json({ ok: true });
}

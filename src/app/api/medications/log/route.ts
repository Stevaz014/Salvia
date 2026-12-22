import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/api-auth";
import { query } from "@/lib/db";

export async function POST(req: NextRequest) {
  const unauth = await requireAuth();
  if (unauth) return unauth;

  const body = (await req.json()) as {
    medication_id?: number;
    log_date?: string;
    scheduled_time?: string;
    taken?: boolean;
  };

  if (!body.medication_id || !body.log_date || !body.scheduled_time) {
    return NextResponse.json(
      { error: "Dati mancanti per registrare l'assunzione" },
      { status: 400 }
    );
  }

  if (body.taken === false) {
    await query(
      `DELETE FROM medication_logs
       WHERE medication_id = $1 AND log_date = $2 AND scheduled_time = $3`,
      [body.medication_id, body.log_date, body.scheduled_time]
    );
  } else {
    await query(
      `INSERT INTO medication_logs (medication_id, log_date, scheduled_time)
       VALUES ($1, $2, $3)
       ON CONFLICT (medication_id, log_date, scheduled_time) DO NOTHING`,
      [body.medication_id, body.log_date, body.scheduled_time]
    );
  }

  return NextResponse.json({ ok: true });
}

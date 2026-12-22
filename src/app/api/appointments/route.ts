import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/api-auth";
import { query } from "@/lib/db";

export async function GET() {
  const unauth = await requireAuth();
  if (unauth) return unauth;

  const res = await query(
    `SELECT id, title, category, appointment_date::text AS appointment_date,
            appointment_time, doctor, location, notes, notify_telegram, notify_hours_before, created_at
     FROM appointments
     ORDER BY appointment_date ASC, appointment_time ASC`
  );
  return NextResponse.json({ appointments: res.rows });
}

export async function POST(req: NextRequest) {
  const unauth = await requireAuth();
  if (unauth) return unauth;

  const body = (await req.json()) as {
    title?: string;
    category?: string;
    appointment_date?: string;
    appointment_time?: string;
    doctor?: string;
    location?: string;
    notes?: string;
    notify_telegram?: boolean;
    notify_hours_before?: number;
  };

  if (!body.title?.trim() || !body.appointment_date) {
    return NextResponse.json(
      { error: "Titolo e data sono obbligatori" },
      { status: 400 }
    );
  }

  const res = await query(
    `INSERT INTO appointments
      (title, category, appointment_date, appointment_time, doctor, location, notes, notify_telegram, notify_hours_before)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING id, title, category, appointment_date::text AS appointment_date,
               appointment_time, doctor, location, notes, notify_telegram, notify_hours_before`,
    [
      body.title.trim(),
      body.category?.trim() || "Visita specialistica",
      body.appointment_date,
      body.appointment_time || "09:00",
      body.doctor?.trim() || "",
      body.location?.trim() || "",
      body.notes?.trim() || "",
      body.notify_telegram ?? true,
      Number(body.notify_hours_before ?? 24),
    ]
  );

  return NextResponse.json({ appointment: res.rows[0] }, { status: 201 });
}

export async function PUT(req: NextRequest) {
  const unauth = await requireAuth();
  if (unauth) return unauth;

  const body = (await req.json()) as {
    id?: number;
    title?: string;
    category?: string;
    appointment_date?: string;
    appointment_time?: string;
    doctor?: string;
    location?: string;
    notes?: string;
    notify_telegram?: boolean;
    notify_hours_before?: number;
  };

  if (!body.id || !body.title?.trim() || !body.appointment_date) {
    return NextResponse.json(
      { error: "ID, titolo e data sono obbligatori" },
      { status: 400 }
    );
  }

  const res = await query(
    `UPDATE appointments
     SET title = $1, category = $2, appointment_date = $3, appointment_time = $4,
         doctor = $5, location = $6, notes = $7, notify_telegram = $8, notify_hours_before = $9
     WHERE id = $10
     RETURNING id, title, category, appointment_date::text AS appointment_date,
               appointment_time, doctor, location, notes, notify_telegram, notify_hours_before`,
    [
      body.title.trim(),
      body.category?.trim() || "Visita specialistica",
      body.appointment_date,
      body.appointment_time || "09:00",
      body.doctor?.trim() || "",
      body.location?.trim() || "",
      body.notes?.trim() || "",
      body.notify_telegram ?? true,
      Number(body.notify_hours_before ?? 24),
      body.id,
    ]
  );

  return NextResponse.json({ appointment: res.rows[0] });
}

export async function DELETE(req: NextRequest) {
  const unauth = await requireAuth();
  if (unauth) return unauth;

  const id = Number(req.nextUrl.searchParams.get("id"));
  if (!id) {
    return NextResponse.json({ error: "ID mancante" }, { status: 400 });
  }

  await query(`DELETE FROM appointments WHERE id = $1`, [id]);
  return NextResponse.json({ ok: true });
}

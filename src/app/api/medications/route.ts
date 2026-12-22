import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/api-auth";
import { query } from "@/lib/db";

export async function GET() {
  const unauth = await requireAuth();
  if (unauth) return unauth;

  const res = await query<{
    id: number;
    name: string;
    dosage: string;
    category: string;
    times_json: string;
    as_needed: boolean;
    active: boolean;
    notify_telegram: boolean;
    notes: string;
    created_at: string;
  }>(`SELECT * FROM medications ORDER BY active DESC, as_needed ASC, id DESC`);

  return NextResponse.json({
    medications: res.rows.map((m) => ({
      ...m,
      times: (() => {
        try {
          return JSON.parse(m.times_json) as string[];
        } catch {
          return [];
        }
      })(),
    })),
  });
}

export async function POST(req: NextRequest) {
  const unauth = await requireAuth();
  if (unauth) return unauth;

  const body = (await req.json()) as {
    name?: string;
    dosage?: string;
    category?: string;
    times?: string[];
    as_needed?: boolean;
    active?: boolean;
    notify_telegram?: boolean;
    notes?: string;
  };

  if (!body.name?.trim()) {
    return NextResponse.json(
      { error: "Il nome del farmaco o integratore è obbligatorio" },
      { status: 400 }
    );
  }

  const times = Array.isArray(body.times)
    ? body.times.filter((t) => /^\d{2}:\d{2}$/.test(t))
    : [];

  const res = await query(
    `INSERT INTO medications (name, dosage, category, times_json, as_needed, active, notify_telegram, notes)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     RETURNING *`,
    [
      body.name.trim(),
      body.dosage?.trim() || "",
      body.category?.trim() || "Terapia",
      JSON.stringify(times),
      Boolean(body.as_needed),
      body.active ?? true,
      body.notify_telegram ?? true,
      body.notes?.trim() || "",
    ]
  );

  const row = res.rows[0] as { times_json: string };
  return NextResponse.json(
    { medication: { ...row, times } },
    { status: 201 }
  );
}

export async function PUT(req: NextRequest) {
  const unauth = await requireAuth();
  if (unauth) return unauth;

  const body = (await req.json()) as {
    id?: number;
    name?: string;
    dosage?: string;
    category?: string;
    times?: string[];
    as_needed?: boolean;
    active?: boolean;
    notify_telegram?: boolean;
    notes?: string;
  };

  if (!body.id || !body.name?.trim()) {
    return NextResponse.json(
      { error: "ID e nome sono obbligatori" },
      { status: 400 }
    );
  }

  const times = Array.isArray(body.times)
    ? body.times.filter((t) => /^\d{2}:\d{2}$/.test(t))
    : [];

  const res = await query(
    `UPDATE medications
     SET name = $1, dosage = $2, category = $3, times_json = $4,
         as_needed = $5, active = $6, notify_telegram = $7, notes = $8
     WHERE id = $9
     RETURNING *`,
    [
      body.name.trim(),
      body.dosage?.trim() || "",
      body.category?.trim() || "Terapia",
      JSON.stringify(times),
      Boolean(body.as_needed),
      body.active ?? true,
      body.notify_telegram ?? true,
      body.notes?.trim() || "",
      body.id,
    ]
  );

  return NextResponse.json({
    medication: { ...res.rows[0], times },
  });
}

export async function DELETE(req: NextRequest) {
  const unauth = await requireAuth();
  if (unauth) return unauth;

  const id = Number(req.nextUrl.searchParams.get("id"));
  if (!id) {
    return NextResponse.json({ error: "ID mancante" }, { status: 400 });
  }

  await query(`DELETE FROM medications WHERE id = $1`, [id]);
  return NextResponse.json({ ok: true });
}

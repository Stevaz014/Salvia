import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/api-auth";
import { query } from "@/lib/db";

export async function GET() {
  const unauth = await requireAuth();
  if (unauth) return unauth;

  const res = await query(
    `SELECT id, title, amount::float8 AS amount, category,
            expense_date::text AS expense_date, payment_method, deductible, notes, created_at
     FROM expenses
     ORDER BY expense_date DESC, id DESC`
  );
  return NextResponse.json({ expenses: res.rows });
}

export async function POST(req: NextRequest) {
  const unauth = await requireAuth();
  if (unauth) return unauth;

  const body = (await req.json()) as {
    title?: string;
    amount?: number;
    category?: string;
    expense_date?: string;
    payment_method?: string;
    deductible?: boolean;
    notes?: string;
  };

  if (!body.title?.trim() || body.amount === undefined || !body.expense_date) {
    return NextResponse.json(
      { error: "Descrizione, importo e data sono obbligatori" },
      { status: 400 }
    );
  }

  const res = await query(
    `INSERT INTO expenses (title, amount, category, expense_date, payment_method, deductible, notes)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING id, title, amount::float8 AS amount, category,
               expense_date::text AS expense_date, payment_method, deductible, notes, created_at`,
    [
      body.title.trim(),
      Number(body.amount),
      body.category?.trim() || "Visita specialistica",
      body.expense_date,
      body.payment_method?.trim() || "Carta",
      body.deductible ?? true,
      body.notes?.trim() || "",
    ]
  );

  return NextResponse.json({ expense: res.rows[0] }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const unauth = await requireAuth();
  if (unauth) return unauth;

  const id = Number(req.nextUrl.searchParams.get("id"));
  if (!id) {
    return NextResponse.json({ error: "ID mancante" }, { status: 400 });
  }

  await query(`DELETE FROM expenses WHERE id = $1`, [id]);
  return NextResponse.json({ ok: true });
}

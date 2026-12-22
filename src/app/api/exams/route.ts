import { NextRequest, NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import crypto from "crypto";
import { requireAuth } from "@/lib/api-auth";
import { query } from "@/lib/db";

const UPLOAD_DIR = process.env.UPLOAD_DIR || path.join(process.cwd(), "uploads");

export async function GET() {
  const unauth = await requireAuth();
  if (unauth) return unauth;

  const res = await query(
    `SELECT id, title, category, exam_date::text AS exam_date, facility, notes,
            original_name, mime_type, file_size, created_at
     FROM exams
     ORDER BY exam_date DESC, id DESC`
  );
  return NextResponse.json({ exams: res.rows });
}

export async function POST(req: NextRequest) {
  const unauth = await requireAuth();
  if (unauth) return unauth;

  const formData = await req.formData();
  const file = formData.get("file");
  const title = String(formData.get("title") || "").trim();
  const category = String(formData.get("category") || "Altro").trim();
  const examDate = String(formData.get("exam_date") || "").trim();
  const facility = String(formData.get("facility") || "").trim();
  const notes = String(formData.get("notes") || "").trim();

  if (!(file instanceof File) || !title || !examDate) {
    return NextResponse.json(
      { error: "File, titolo e data dell'esame sono obbligatori" },
      { status: 400 }
    );
  }

  if (file.size > 20 * 1024 * 1024) {
    return NextResponse.json(
      { error: "Il file supera il limite di 20 MB" },
      { status: 400 }
    );
  }

  await fs.mkdir(UPLOAD_DIR, { recursive: true });

  const ext = path.extname(file.name).toLowerCase().replace(/[^a-z0-9.]/g, "");
  const storedName = `${Date.now()}-${crypto.randomBytes(8).toString("hex")}${ext}`;
  const destPath = path.join(UPLOAD_DIR, storedName);

  const buffer = Buffer.from(await file.arrayBuffer());
  await fs.writeFile(destPath, buffer);

  const res = await query(
    `INSERT INTO exams (title, category, exam_date, facility, notes, file_name, original_name, mime_type, file_size)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING id, title, category, exam_date::text AS exam_date, facility, notes,
               original_name, mime_type, file_size, created_at`,
    [
      title,
      category,
      examDate,
      facility,
      notes,
      storedName,
      file.name,
      file.type || "application/octet-stream",
      file.size,
    ]
  );

  return NextResponse.json({ exam: res.rows[0] }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const unauth = await requireAuth();
  if (unauth) return unauth;

  const id = Number(req.nextUrl.searchParams.get("id"));
  if (!id) {
    return NextResponse.json({ error: "ID mancante" }, { status: 400 });
  }

  const res = await query<{ file_name: string }>(
    `DELETE FROM exams WHERE id = $1 RETURNING file_name`,
    [id]
  );

  const fileName = res.rows[0]?.file_name;
  if (fileName) {
    const filePath = path.join(UPLOAD_DIR, path.basename(fileName));
    await fs.unlink(filePath).catch(() => {});
  }

  return NextResponse.json({ ok: true });
}

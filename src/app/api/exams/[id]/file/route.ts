import { NextRequest, NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import { requireAuth } from "@/lib/api-auth";
import { query } from "@/lib/db";

const UPLOAD_DIR = process.env.UPLOAD_DIR || path.join(process.cwd(), "uploads");

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const unauth = await requireAuth();
  if (unauth) return unauth;

  const { id } = await context.params;
  const examId = Number(id);
  if (!examId) {
    return NextResponse.json({ error: "ID non valido" }, { status: 400 });
  }

  const res = await query<{
    file_name: string;
    original_name: string;
    mime_type: string;
  }>(`SELECT file_name, original_name, mime_type FROM exams WHERE id = $1`, [
    examId,
  ]);

  const exam = res.rows[0];
  if (!exam) {
    return NextResponse.json({ error: "Esame non trovato" }, { status: 404 });
  }

  const safePath = path.join(UPLOAD_DIR, path.basename(exam.file_name));
  try {
    const data = await fs.readFile(safePath);
    return new NextResponse(data, {
      headers: {
        "Content-Type": exam.mime_type || "application/octet-stream",
        "Content-Disposition": `inline; filename="${encodeURIComponent(exam.original_name)}"`,
      },
    });
  } catch {
    return NextResponse.json(
      { error: "File non trovato su disco" },
      { status: 404 }
    );
  }
}

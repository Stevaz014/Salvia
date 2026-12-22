import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/api-auth";
import { query } from "@/lib/db";

export async function GET() {
  const unauth = await requireAuth();
  if (unauth) return unauth;

  const [foodsRes, recipesRes] = await Promise.all([
    query(`SELECT * FROM food_items ORDER BY recommendation ASC, is_custom DESC, name ASC`),
    query<{
      id: number;
      title: string;
      meal_type: string;
      prep_minutes: number;
      ingredients_json: string;
      steps_json: string;
      benefits: string;
      is_favorite: boolean;
      is_custom: boolean;
    }>(`SELECT * FROM recipes ORDER BY is_favorite DESC, is_custom DESC, id ASC`),
  ]);

  return NextResponse.json({
    foods: foodsRes.rows,
    recipes: recipesRes.rows.map((r) => ({
      ...r,
      ingredients: (() => {
        try {
          return JSON.parse(r.ingredients_json) as string[];
        } catch {
          return [];
        }
      })(),
      steps: (() => {
        try {
          return JSON.parse(r.steps_json) as string[];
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
    kind?: "food" | "recipe" | "toggle_favorite";
    id?: number;
    is_favorite?: boolean;
    name?: string;
    category?: string;
    recommendation?: string;
    benefits?: string;
    notes?: string;
    title?: string;
    meal_type?: string;
    prep_minutes?: number;
    ingredients?: string[];
    steps?: string[];
  };

  if (body.kind === "toggle_favorite" && body.id) {
    await query(`UPDATE recipes SET is_favorite = $1 WHERE id = $2`, [
      Boolean(body.is_favorite),
      body.id,
    ]);
    return NextResponse.json({ ok: true });
  }

  if (body.kind === "food") {
    if (!body.name?.trim()) {
      return NextResponse.json({ error: "Nome alimento obbligatorio" }, { status: 400 });
    }
    const res = await query(
      `INSERT INTO food_items (name, category, recommendation, benefits, notes, is_custom)
       VALUES ($1, $2, $3, $4, $5, TRUE) RETURNING *`,
      [
        body.name.trim(),
        body.category?.trim() || "Altro",
        body.recommendation === "moderate" ? "moderate" : "recommended",
        body.benefits?.trim() || "",
        body.notes?.trim() || "",
      ]
    );
    return NextResponse.json({ food: res.rows[0] }, { status: 201 });
  }

  if (body.kind === "recipe") {
    if (!body.title?.trim()) {
      return NextResponse.json({ error: "Titolo ricetta obbligatorio" }, { status: 400 });
    }
    const ingredients = Array.isArray(body.ingredients) ? body.ingredients : [];
    const steps = Array.isArray(body.steps) ? body.steps : [];
    const res = await query(
      `INSERT INTO recipes (title, meal_type, prep_minutes, ingredients_json, steps_json, benefits, is_custom)
       VALUES ($1, $2, $3, $4, $5, $6, TRUE) RETURNING *`,
      [
        body.title.trim(),
        body.meal_type?.trim() || "Pranzo",
        Number(body.prep_minutes ?? 20),
        JSON.stringify(ingredients),
        JSON.stringify(steps),
        body.benefits?.trim() || "",
      ]
    );
    return NextResponse.json(
      { recipe: { ...res.rows[0], ingredients, steps } },
      { status: 201 }
    );
  }

  return NextResponse.json({ error: "Richiesta non valida" }, { status: 400 });
}

export async function DELETE(req: NextRequest) {
  const unauth = await requireAuth();
  if (unauth) return unauth;

  const kind = req.nextUrl.searchParams.get("kind");
  const id = Number(req.nextUrl.searchParams.get("id"));
  if (!id || !kind) {
    return NextResponse.json({ error: "Parametri mancanti" }, { status: 400 });
  }

  if (kind === "food") {
    await query(`DELETE FROM food_items WHERE id = $1 AND is_custom = TRUE`, [id]);
  } else if (kind === "recipe") {
    await query(`DELETE FROM recipes WHERE id = $1 AND is_custom = TRUE`, [id]);
  }

  return NextResponse.json({ ok: true });
}

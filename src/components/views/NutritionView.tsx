"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Heart,
  Plus,
  Salad,
  Trash2,
  UtensilsCrossed,
} from "lucide-react";
import type { FoodItem, Recipe } from "@/types/salvia";

export function NutritionView() {
  const [foods, setFoods] = useState<FoodItem[]>([]);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [subTab, setSubTab] = useState<"foods" | "recipes">("foods");
  const [foodFilter, setFoodFilter] = useState<"all" | "recommended" | "moderate">(
    "all"
  );
  const [mealFilter, setMealFilter] = useState("Tutte");

  const [showAddFood, setShowAddFood] = useState(false);
  const [foodName, setFoodName] = useState("");
  const [foodCat, setFoodCat] = useState("Verdure");
  const [foodRec, setFoodRec] = useState<"recommended" | "moderate">("recommended");
  const [foodBenefits, setFoodBenefits] = useState("");

  const [showAddRecipe, setShowAddRecipe] = useState(false);
  const [recipeTitle, setRecipeTitle] = useState("");
  const [recipeMeal, setRecipeMeal] = useState("Pranzo");
  const [recipePrep, setRecipePrep] = useState(20);
  const [recipeIngredients, setRecipeIngredients] = useState("");
  const [recipeSteps, setRecipeSteps] = useState("");
  const [recipeBenefits, setRecipeBenefits] = useState("");

  async function load() {
    setLoading(true);
    try {
      const res = await fetch("/api/nutrition");
      if (res.ok) {
        const json = (await res.json()) as { foods: FoodItem[]; recipes: Recipe[] };
        setFoods(json.foods);
        setRecipes(json.recipes);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function handleAddFood(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/nutrition", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "food",
        name: foodName,
        category: foodCat,
        recommendation: foodRec,
        benefits: foodBenefits,
      }),
    });
    if (res.ok) {
      setFoodName("");
      setFoodBenefits("");
      setShowAddFood(false);
      await load();
    }
  }

  async function handleAddRecipe(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/nutrition", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "recipe",
        title: recipeTitle,
        meal_type: recipeMeal,
        prep_minutes: recipePrep,
        ingredients: recipeIngredients
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        steps: recipeSteps
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        benefits: recipeBenefits,
      }),
    });
    if (res.ok) {
      setRecipeTitle("");
      setRecipeIngredients("");
      setRecipeSteps("");
      setRecipeBenefits("");
      setShowAddRecipe(false);
      await load();
    }
  }

  async function toggleFavorite(recipe: Recipe) {
    await fetch("/api/nutrition", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "toggle_favorite",
        id: recipe.id,
        is_favorite: !recipe.is_favorite,
      }),
    });
    await load();
  }

  async function deleteCustom(kind: "food" | "recipe", id: number) {
    await fetch(`/api/nutrition?kind=${kind}&id=${id}`, { method: "DELETE" });
    await load();
  }

  const filteredFoods =
    foodFilter === "all"
      ? foods
      : foods.filter((f) => f.recommendation === foodFilter);

  const filteredRecipes =
    mealFilter === "Tutte"
      ? recipes
      : recipes.filter((r) => r.meal_type === mealFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-[#1f2f25]">
            Alimentazione e ricette antinfiammatorie
          </h2>
          <p className="text-sm text-[#5a6e61]">
            Indicazioni alimentari e idee di piatti pensati per ridurre l&apos;infiammazione.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-[#d5e0d7] bg-white p-1">
          <button
            onClick={() => setSubTab("foods")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-medium transition ${
              subTab === "foods"
                ? "bg-[#5e826b] text-white"
                : "text-[#5a6e61] hover:text-[#1f2f25]"
            }`}
          >
            <Salad className="h-4 w-4" />
            Alimenti
          </button>
          <button
            onClick={() => setSubTab("recipes")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-medium transition ${
              subTab === "recipes"
                ? "bg-[#5e826b] text-white"
                : "text-[#5a6e61] hover:text-[#1f2f25]"
            }`}
          >
            <UtensilsCrossed className="h-4 w-4" />
            Ricette
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-[#d5e0d7] bg-[#e8efe9]/70 px-4 py-3 text-xs text-[#394d40]">
        <strong>Nota informativa:</strong> queste indicazioni sono di supporto
        generale per una dieta antinfiammatoria. Ogni persona ha tolleranze diverse:
        per un piano nutrizionale personalizzato consulta sempre un nutrizionista o
        il tuo medico specialista.
      </div>

      {loading ? (
        <p className="text-sm text-[#5a6e61]">Caricamento...</p>
      ) : subTab === "foods" ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-2">
              {[
                { id: "all", label: "Tutti" },
                { id: "recommended", label: "Consigliati" },
                { id: "moderate", label: "Da moderare" },
              ].map((pill) => (
                <button
                  key={pill.id}
                  onClick={() =>
                    setFoodFilter(pill.id as "all" | "recommended" | "moderate")
                  }
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                    foodFilter === pill.id
                      ? "bg-[#5e826b] text-white"
                      : "border border-[#d5e0d7] bg-white text-[#5a6e61]"
                  }`}
                >
                  {pill.label}
                </button>
              ))}
            </div>

            <button
              onClick={() => setShowAddFood((s) => !s)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#5e826b] bg-white px-3 py-1.5 text-xs font-semibold text-[#5e826b] hover:bg-[#5e826b] hover:text-white"
            >
              <Plus className="h-3.5 w-3.5" />
              Aggiungi nota alimento
            </button>
          </div>

          {showAddFood && (
            <form
              onSubmit={handleAddFood}
              className="space-y-3 rounded-2xl border border-[#d5e0d7] bg-white p-4"
            >
              <div className="grid gap-3 sm:grid-cols-3">
                <input
                  required
                  value={foodName}
                  onChange={(e) => setFoodName(e.target.value)}
                  placeholder="Nome alimento"
                  className="rounded-xl border border-[#d5e0d7] px-3 py-2 text-sm"
                />
                <input
                  value={foodCat}
                  onChange={(e) => setFoodCat(e.target.value)}
                  placeholder="Categoria (es. Frutta)"
                  className="rounded-xl border border-[#d5e0d7] px-3 py-2 text-sm"
                />
                <select
                  value={foodRec}
                  onChange={(e) =>
                    setFoodRec(e.target.value as "recommended" | "moderate")
                  }
                  className="rounded-xl border border-[#d5e0d7] bg-white px-3 py-2 text-sm"
                >
                  <option value="recommended">Consigliato / Ben tollerato</option>
                  <option value="moderate">Da moderare / Trigger</option>
                </select>
              </div>
              <input
                value={foodBenefits}
                onChange={(e) => setFoodBenefits(e.target.value)}
                placeholder="Benefici o note personali (es. mi dà gonfiore se mangiato la sera)"
                className="w-full rounded-xl border border-[#d5e0d7] px-3 py-2 text-sm"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddFood(false)}
                  className="rounded-xl border border-[#d5e0d7] px-3 py-1.5 text-xs"
                >
                  Annulla
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#5e826b] px-4 py-1.5 text-xs font-medium text-white"
                >
                  Salva alimento
                </button>
              </div>
            </form>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            {filteredFoods.map((food) => {
              const isRec = food.recommendation === "recommended";
              return (
                <div
                  key={food.id}
                  className="rounded-2xl border border-[#d5e0d7] bg-white p-4 shadow-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {isRec ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#5e826b]" />
                      ) : (
                        <AlertCircle className="h-4 w-4 shrink-0 text-[#c98a5b]" />
                      )}
                      <h3 className="font-semibold text-[#1f2f25]">{food.name}</h3>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                          isRec
                            ? "bg-[#e8efe9] text-[#4b6b57]"
                            : "bg-[#f8efe8] text-[#9c643b]"
                        }`}
                      >
                        {isRec ? "Consigliato" : "Da moderare"}
                      </span>
                      {food.is_custom && (
                        <button
                          onClick={() => void deleteCustom("food", food.id)}
                          className="text-[#8a6d6d] hover:text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="mt-1 text-xs font-medium text-[#5a6e61]">
                    {food.category}
                  </p>
                  {food.benefits && (
                    <p className="mt-2 text-sm text-[#394d40]">{food.benefits}</p>
                  )}
                  {food.notes && (
                    <p className="mt-1 text-xs italic text-[#5a6e61]">{food.notes}</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-2">
              {["Tutte", "Colazione", "Pranzo", "Cena", "Tisane e Snack"].map(
                (m) => (
                  <button
                    key={m}
                    onClick={() => setMealFilter(m)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                      mealFilter === m
                        ? "bg-[#5e826b] text-white"
                        : "border border-[#d5e0d7] bg-white text-[#5a6e61]"
                    }`}
                  >
                    {m}
                  </button>
                )
              )}
            </div>

            <button
              onClick={() => setShowAddRecipe((s) => !s)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#5e826b] bg-white px-3 py-1.5 text-xs font-semibold text-[#5e826b] hover:bg-[#5e826b] hover:text-white"
            >
              <Plus className="h-3.5 w-3.5" />
              Nuova ricetta
            </button>
          </div>

          {showAddRecipe && (
            <form
              onSubmit={handleAddRecipe}
              className="space-y-3 rounded-2xl border border-[#d5e0d7] bg-white p-4"
            >
              <div className="grid gap-3 sm:grid-cols-3">
                <input
                  required
                  value={recipeTitle}
                  onChange={(e) => setRecipeTitle(e.target.value)}
                  placeholder="Titolo ricetta *"
                  className="rounded-xl border border-[#d5e0d7] px-3 py-2 text-sm"
                />
                <select
                  value={recipeMeal}
                  onChange={(e) => setRecipeMeal(e.target.value)}
                  className="rounded-xl border border-[#d5e0d7] bg-white px-3 py-2 text-sm"
                >
                  <option value="Colazione">Colazione</option>
                  <option value="Pranzo">Pranzo</option>
                  <option value="Cena">Cena</option>
                  <option value="Tisane e Snack">Tisane e Snack</option>
                </select>
                <input
                  type="number"
                  min={1}
                  value={recipePrep}
                  onChange={(e) => setRecipePrep(Number(e.target.value))}
                  placeholder="Minuti"
                  className="rounded-xl border border-[#d5e0d7] px-3 py-2 text-sm"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <textarea
                  rows={3}
                  value={recipeIngredients}
                  onChange={(e) => setRecipeIngredients(e.target.value)}
                  placeholder="Ingredienti (uno per riga)"
                  className="rounded-xl border border-[#d5e0d7] px-3 py-2 text-sm"
                />
                <textarea
                  rows={3}
                  value={recipeSteps}
                  onChange={(e) => setRecipeSteps(e.target.value)}
                  placeholder="Passaggi (uno per riga)"
                  className="rounded-xl border border-[#d5e0d7] px-3 py-2 text-sm"
                />
              </div>
              <input
                value={recipeBenefits}
                onChange={(e) => setRecipeBenefits(e.target.value)}
                placeholder="Benefici antinfiammatori"
                className="w-full rounded-xl border border-[#d5e0d7] px-3 py-2 text-sm"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddRecipe(false)}
                  className="rounded-xl border border-[#d5e0d7] px-3 py-1.5 text-xs"
                >
                  Annulla
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#5e826b] px-4 py-1.5 text-xs font-medium text-white"
                >
                  Salva ricetta
                </button>
              </div>
            </form>
          )}

          <div className="grid gap-4 lg:grid-cols-2">
            {filteredRecipes.map((r) => (
              <div
                key={r.id}
                className="flex flex-col justify-between rounded-2xl border border-[#d5e0d7] bg-white p-5 shadow-xs"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-[#5a6e61]">
                        <span className="rounded-md bg-[#e8efe9] px-2 py-0.5 font-medium text-[#4b6b57]">
                          {r.meal_type}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" /> {r.prep_minutes} min
                        </span>
                      </div>
                      <h3 className="mt-1.5 text-base font-semibold text-[#1f2f25]">
                        {r.title}
                      </h3>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => void toggleFavorite(r)}
                        className={`rounded-lg p-1.5 transition ${
                          r.is_favorite
                            ? "text-rose-500"
                            : "text-[#9db3a4] hover:text-rose-400"
                        }`}
                        title="Preferita"
                      >
                        <Heart
                          className="h-4 w-4"
                          fill={r.is_favorite ? "currentColor" : "none"}
                        />
                      </button>
                      {r.is_custom && (
                        <button
                          onClick={() => void deleteCustom("recipe", r.id)}
                          className="rounded-lg p-1.5 text-[#8a6d6d] hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  {r.benefits && (
                    <p className="mt-2 rounded-xl bg-[#f4f7f4] px-3 py-2 text-xs text-[#394d40]">
                      {r.benefits}
                    </p>
                  )}

                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-[#5a6e61]">
                        Ingredienti
                      </p>
                      <ul className="mt-1 list-disc space-y-1 pl-4 text-xs text-[#394d40]">
                        {r.ingredients.map((ing, i) => (
                          <li key={i}>{ing}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-[#5a6e61]">
                        Preparazione
                      </p>
                      <ol className="mt-1 list-decimal space-y-1 pl-4 text-xs text-[#394d40]">
                        {r.steps.map((st, i) => (
                          <li key={i}>{st}</li>
                        ))}
                      </ol>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

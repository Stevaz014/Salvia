"use client";

import { useEffect, useState } from "react";
import { Download, Plus, Receipt, Trash2 } from "lucide-react";
import type { Expense } from "@/types/salvia";

const EXPENSE_CATEGORIES = [
  "Visita specialistica",
  "Esami / Diagnostica",
  "Farmaci",
  "Integratori",
  "Fisioterapia / Osteopatia",
  "Altro",
];

export function ExpensesView() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState(EXPENSE_CATEGORIES[0]);
  const [expenseDate, setExpenseDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [paymentMethod, setPaymentMethod] = useState("Carta");
  const [deductible, setDeductible] = useState(true);
  const [notes, setNotes] = useState("");

  async function load() {
    setLoading(true);
    try {
      const res = await fetch("/api/expenses");
      if (res.ok) {
        const json = (await res.json()) as { expenses: Expense[] };
        setExpenses(json.expenses);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/expenses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        amount: Number(amount),
        category,
        expense_date: expenseDate,
        payment_method: paymentMethod,
        deductible,
        notes,
      }),
    });
    if (res.ok) {
      setTitle("");
      setAmount("");
      setNotes("");
      setShowForm(false);
      await load();
    }
  }

  async function handleDelete(id: number) {
    await fetch(`/api/expenses?id=${id}`, { method: "DELETE" });
    await load();
  }

  function exportCsv() {
    const header = [
      "Data",
      "Descrizione",
      "Categoria",
      "Importo (EUR)",
      "Pagamento",
      "Detraibile 730",
      "Note",
    ];
    const rows = expenses.map((e) => [
      e.expense_date,
      `"${e.title.replace(/"/g, '""')}"`,
      `"${e.category}"`,
      e.amount.toFixed(2),
      e.payment_method,
      e.deductible ? "Si" : "No",
      `"${(e.notes || "").replace(/"/g, '""')}"`,
    ]);
    const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `salvia-spese-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const now = new Date();
  const currentMonth = now.toISOString().slice(0, 7);
  const currentYear = String(now.getFullYear());

  const monthTotal = expenses
    .filter((e) => e.expense_date.startsWith(currentMonth))
    .reduce((acc, e) => acc + e.amount, 0);

  const yearTotal = expenses
    .filter((e) => e.expense_date.startsWith(currentYear))
    .reduce((acc, e) => acc + e.amount, 0);

  const deductibleYearTotal = expenses
    .filter((e) => e.expense_date.startsWith(currentYear) && e.deductible)
    .reduce((acc, e) => acc + e.amount, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-[#1f2f25]">Spese mediche</h2>
          <p className="text-sm text-[#5a6e61]">
            Tieni traccia di visite, farmaci, integratori e spese detraibili.
          </p>
        </div>
        <div className="flex gap-2">
          {expenses.length > 0 && (
            <button
              onClick={exportCsv}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#d5e0d7] bg-white px-3.5 py-2.5 text-sm font-medium text-[#5a6e61] hover:bg-[#f4f7f4]"
            >
              <Download className="h-4 w-4" />
              CSV
            </button>
          )}
          <button
            onClick={() => setShowForm((s) => !s)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#5e826b] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#4b6b57]"
          >
            <Plus className="h-4 w-4" />
            Nuova spesa
          </button>
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#d5e0d7] bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-[#5a6e61]">Questo mese</p>
          <p className="mt-1 text-2xl font-semibold text-[#1f2f25]">
            € {monthTotal.toFixed(2)}
          </p>
        </div>
        <div className="rounded-2xl border border-[#d5e0d7] bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-[#5a6e61]">Totale {currentYear}</p>
          <p className="mt-1 text-2xl font-semibold text-[#1f2f25]">
            € {yearTotal.toFixed(2)}
          </p>
        </div>
        <div className="rounded-2xl border border-[#d5e0d7] bg-[#e8efe9]/70 p-4 shadow-xs">
          <p className="text-xs font-medium text-[#4b6b57]">
            Detraibili {currentYear} (730)
          </p>
          <p className="mt-1 text-2xl font-semibold text-[#1f2f25]">
            € {deductibleYearTotal.toFixed(2)}
          </p>
        </div>
      </div>

      {showForm && (
        <form
          onSubmit={handleAdd}
          className="space-y-4 rounded-2xl border border-[#d5e0d7] bg-white p-5 shadow-xs"
        >
          <h3 className="text-base font-semibold text-[#1f2f25]">
            Registra nuova spesa
          </h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#5a6e61]">
                Descrizione *
              </label>
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Es. Visita ginecologica + ecografia"
                className="mt-1 w-full rounded-xl border border-[#d5e0d7] px-3 py-2 text-sm focus:border-[#5e826b] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5a6e61]">
                Importo (€) *
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="120.00"
                className="mt-1 w-full rounded-xl border border-[#d5e0d7] px-3 py-2 text-sm focus:border-[#5e826b] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5a6e61]">
                Categoria
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#d5e0d7] bg-white px-3 py-2 text-sm focus:border-[#5e826b] focus:outline-none"
              >
                {EXPENSE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5a6e61]">
                Data *
              </label>
              <input
                type="date"
                required
                value={expenseDate}
                onChange={(e) => setExpenseDate(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#d5e0d7] px-3 py-2 text-sm focus:border-[#5e826b] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5a6e61]">
                Metodo di pagamento
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#d5e0d7] bg-white px-3 py-2 text-sm focus:border-[#5e826b] focus:outline-none"
              >
                <option value="Carta">Carta / Bancomat (tracciabile)</option>
                <option value="Bonifico">Bonifico</option>
                <option value="Contanti">Contanti</option>
              </select>
            </div>
            <div className="flex items-end pb-2">
              <label className="inline-flex items-center gap-2 text-sm text-[#1f2f25]">
                <input
                  type="checkbox"
                  checked={deductible}
                  onChange={(e) => setDeductible(e.target.checked)}
                  className="h-4 w-4 accent-[#5e826b]"
                />
                Spesa sanitaria detraibile (730)
              </label>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#5a6e61]">Note</label>
            <input
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#d5e0d7] px-3 py-2 text-sm focus:border-[#5e826b] focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-xl border border-[#d5e0d7] px-4 py-2 text-sm text-[#5a6e61]"
            >
              Annulla
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#5e826b] px-4 py-2 text-sm font-medium text-white hover:bg-[#4b6b57]"
            >
              Salva spesa
            </button>
          </div>
        </form>
      )}

      {/* List */}
      <div className="rounded-2xl border border-[#d5e0d7] bg-white p-5 shadow-xs">
        <h3 className="mb-3 flex items-center gap-2 text-base font-semibold text-[#1f2f25]">
          <Receipt className="h-4 w-4 text-[#5e826b]" />
          Storico spese
        </h3>
        {loading ? (
          <p className="text-sm text-[#5a6e61]">Caricamento spese...</p>
        ) : expenses.length === 0 ? (
          <p className="text-sm text-[#5a6e61]">Nessuna spesa registrata.</p>
        ) : (
          <div className="divide-y divide-[#edf2ee]">
            {expenses.map((exp) => (
              <div
                key={exp.id}
                className="flex flex-col justify-between gap-2 py-3 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-medium text-[#5a6e61]">
                      {exp.expense_date}
                    </span>
                    <span className="rounded-md bg-[#f4f7f4] px-2 py-0.5 text-xs text-[#5a6e61]">
                      {exp.category}
                    </span>
                    {exp.deductible && (
                      <span className="rounded-md bg-[#e8efe9] px-2 py-0.5 text-[11px] font-medium text-[#4b6b57]">
                        Detraibile
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 font-medium text-[#1f2f25]">{exp.title}</p>
                  {exp.notes && (
                    <p className="text-xs text-[#5a6e61]">{exp.notes}</p>
                  )}
                </div>

                <div className="flex items-center gap-3 self-end sm:self-center">
                  <div className="text-right">
                    <p className="font-semibold text-[#1f2f25]">
                      € {exp.amount.toFixed(2)}
                    </p>
                    <p className="text-[11px] text-[#5a6e61]">
                      {exp.payment_method}
                    </p>
                  </div>
                  <button
                    onClick={() => void handleDelete(exp.id)}
                    className="rounded-lg p-1.5 text-[#8a6d6d] hover:bg-red-50 hover:text-red-600"
                    title="Elimina"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

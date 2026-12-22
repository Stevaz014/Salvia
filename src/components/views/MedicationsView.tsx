"use client";

import { useEffect, useState } from "react";
import { Bell, Clock, Pill, Plus, Trash2 } from "lucide-react";
import type { Medication } from "@/types/salvia";

const MED_CATEGORIES = [
  "Terapia ormonale",
  "Integratore",
  "Antidolorifico",
  "Altro",
];

export function MedicationsView() {
  const [meds, setMeds] = useState<Medication[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const [name, setName] = useState("");
  const [dosage, setDosage] = useState("");
  const [category, setCategory] = useState(MED_CATEGORIES[0]);
  const [timesText, setTimesText] = useState("08:00");
  const [asNeeded, setAsNeeded] = useState(false);
  const [notifyTelegram, setNotifyTelegram] = useState(true);
  const [notes, setNotes] = useState("");

  async function load() {
    setLoading(true);
    try {
      const res = await fetch("/api/medications");
      if (res.ok) {
        const json = (await res.json()) as { medications: Medication[] };
        setMeds(json.medications);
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
    const times = timesText
      .split(",")
      .map((s) => s.trim())
      .filter((s) => /^\d{2}:\d{2}$/.test(s));

    const res = await fetch("/api/medications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        dosage,
        category,
        times: asNeeded ? [] : times,
        as_needed: asNeeded,
        active: true,
        notify_telegram: asNeeded ? false : notifyTelegram,
        notes,
      }),
    });

    if (res.ok) {
      setName("");
      setDosage("");
      setTimesText("08:00");
      setAsNeeded(false);
      setNotes("");
      setShowForm(false);
      await load();
    }
  }

  async function toggleActive(med: Medication) {
    await fetch("/api/medications", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...med, active: !med.active }),
    });
    await load();
  }

  async function handleDelete(id: number) {
    await fetch(`/api/medications?id=${id}`, { method: "DELETE" });
    await load();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-[#1f2f25]">
            Terapie, farmaci e orari
          </h2>
          <p className="text-sm text-[#5a6e61]">
            Gestisci farmaci, integratori e orari di assunzione con notifiche Telegram.
          </p>
        </div>
        <button
          onClick={() => setShowForm((s) => !s)}
          className="inline-flex items-center gap-2 rounded-xl bg-[#5e826b] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#4b6b57]"
        >
          <Plus className="h-4 w-4" />
          Aggiungi terapia
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleAdd}
          className="space-y-4 rounded-2xl border border-[#d5e0d7] bg-white p-5 shadow-xs"
        >
          <h3 className="text-base font-semibold text-[#1f2f25]">
            Nuovo farmaco o integratore
          </h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#5a6e61]">
                Nome *
              </label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Es. Dienogest / Magnesio Bisglicinato"
                className="mt-1 w-full rounded-xl border border-[#d5e0d7] px-3 py-2 text-sm focus:border-[#5e826b] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5a6e61]">
                Dosaggio
              </label>
              <input
                value={dosage}
                onChange={(e) => setDosage(e.target.value)}
                placeholder="Es. 1 compressa (2mg)"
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
                {MED_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#5a6e61]">
                Orari (separati da virgola, formato HH:MM)
              </label>
              <input
                disabled={asNeeded}
                value={timesText}
                onChange={(e) => setTimesText(e.target.value)}
                placeholder="08:00, 20:00"
                className="mt-1 w-full rounded-xl border border-[#d5e0d7] px-3 py-2 text-sm focus:border-[#5e826b] focus:outline-none disabled:bg-[#f4f7f4]"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-6 rounded-xl bg-[#f4f7f4] p-3">
            <label className="inline-flex items-center gap-2 text-sm text-[#1f2f25]">
              <input
                type="checkbox"
                checked={asNeeded}
                onChange={(e) => setAsNeeded(e.target.checked)}
                className="h-4 w-4 accent-[#5e826b]"
              />
              Solo al bisogno (senza orario fisso)
            </label>

            {!asNeeded && (
              <label className="inline-flex items-center gap-2 text-sm text-[#1f2f25]">
                <input
                  type="checkbox"
                  checked={notifyTelegram}
                  onChange={(e) => setNotifyTelegram(e.target.checked)}
                  className="h-4 w-4 accent-[#5e826b]"
                />
                Invia promemoria su Telegram agli orari indicati
              </label>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-[#5a6e61]">
              Note (es. a stomaco pieno, lontano dal caffè)
            </label>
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
              Salva terapia
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="text-sm text-[#5a6e61]">Caricamento terapie...</p>
      ) : meds.length === 0 ? (
        <div className="rounded-2xl border border-[#d5e0d7] bg-white p-6 text-center text-sm text-[#5a6e61]">
          Nessuna terapia registrata.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {meds.map((m) => (
            <div
              key={m.id}
              className={`rounded-2xl border p-4 shadow-xs transition ${
                m.active
                  ? "border-[#d5e0d7] bg-white"
                  : "border-[#e4eae5] bg-[#f4f7f4]/70 opacity-70"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="rounded-xl bg-[#e8efe9] p-2 text-[#5e826b]">
                    <Pill className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-[#1f2f25]">{m.name}</h3>
                    <p className="text-xs text-[#5a6e61]">
                      {m.category}
                      {m.dosage ? ` • ${m.dosage}` : ""}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => void handleDelete(m.id)}
                  className="rounded-lg p-1.5 text-[#8a6d6d] hover:bg-red-50 hover:text-red-600"
                  title="Elimina"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                {m.as_needed ? (
                  <span className="rounded-lg bg-[#f4f7f4] px-2.5 py-1 text-xs font-medium text-[#5a6e61]">
                    Al bisogno
                  </span>
                ) : (
                  m.times.map((t) => (
                    <span
                      key={t}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#e8efe9] px-2.5 py-1 text-xs font-semibold text-[#4b6b57]"
                    >
                      <Clock className="h-3 w-3" /> {t}
                    </span>
                  ))
                )}

                {m.notify_telegram && !m.as_needed && (
                  <span className="inline-flex items-center gap-1 text-xs text-[#5e826b]">
                    <Bell className="h-3.5 w-3.5" /> Telegram
                  </span>
                )}
              </div>

              {m.notes && (
                <p className="mt-2.5 text-xs text-[#5a6e61]">{m.notes}</p>
              )}

              <div className="mt-3 flex justify-end border-t border-[#edf2ee] pt-2.5">
                <button
                  onClick={() => void toggleActive(m)}
                  className="text-xs font-medium text-[#5e826b] hover:underline"
                >
                  {m.active ? "Metti in pausa" : "Riattiva terapia"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

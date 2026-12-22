"use client";

import { useEffect, useState } from "react";
import {
  Calendar,
  CheckCircle2,
  Circle,
  HeartPulse,
  Pill,
  Receipt,
  Send,
  Sparkles,
} from "lucide-react";
import type { DashboardData } from "@/types/salvia";

interface DashboardViewProps {
  onNavigate: (tab: string) => void;
}

export function DashboardView({ onNavigate }: DashboardViewProps) {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [pain, setPain] = useState(2);
  const [energy, setEnergy] = useState(6);
  const [symptomNotes, setSymptomNotes] = useState("");
  const [savingSymptom, setSavingSymptom] = useState(false);
  const [savedBanner, setSavedBanner] = useState(false);

  async function loadDashboard() {
    setLoading(true);
    try {
      const res = await fetch("/api/dashboard");
      if (res.ok) {
        const json = (await res.json()) as DashboardData;
        setData(json);
        if (json.todaySymptom) {
          setPain(json.todaySymptom.pain_level);
          setEnergy(json.todaySymptom.energy_level);
          setSymptomNotes(json.todaySymptom.notes);
        }
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadDashboard();
  }, []);

  async function toggleDose(medId: number, time: string, currentlyTaken: boolean) {
    if (!data) return;
    await fetch("/api/medications/log", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        medication_id: medId,
        log_date: data.today,
        scheduled_time: time,
        taken: !currentlyTaken,
      }),
    });
    await loadDashboard();
  }

  async function saveSymptom(e: React.FormEvent) {
    e.preventDefault();
    if (!data) return;
    setSavingSymptom(true);
    try {
      await fetch("/api/dashboard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          log_date: data.today,
          pain_level: pain,
          energy_level: energy,
          notes: symptomNotes,
        }),
      });
      setSavedBanner(true);
      setTimeout(() => setSavedBanner(false), 2500);
    } finally {
      setSavingSymptom(false);
    }
  }

  if (loading || !data) {
    return (
      <div className="p-8 text-center text-[#5a6e61]">
        Caricamento riepilogo giornaliero...
      </div>
    );
  }

  const scheduledDoses = data.medications
    .filter((m) => !m.as_needed)
    .flatMap((m) =>
      m.times.map((time) => ({
        med: m,
        time,
        taken: data.takenLogs.some(
          (l) => l.medication_id === m.id && l.scheduled_time === time
        ),
      }))
    )
    .sort((a, b) => a.time.localeCompare(b.time));

  const takenCount = scheduledDoses.filter((d) => d.taken).length;

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-[#5e826b] to-[#749981] p-6 text-white shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium text-[#e8efe9]">
              {new Date(data.today + "T12:00:00").toLocaleDateString("it-IT", {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </p>
            <h2 className="mt-1 text-2xl font-semibold">
              {data.userName ? `Ciao ${data.userName}, ` : "Benvenuta su Salvia — "}
              prendiamoci cura di te oggi
            </h2>
          </div>
          <button
            onClick={() => onNavigate("impostazioni")}
            className="inline-flex items-center gap-2 self-start rounded-xl bg-white/15 px-3.5 py-2 text-xs font-medium text-white backdrop-blur transition hover:bg-white/25"
          >
            <Send className="h-3.5 w-3.5" />
            {data.telegramConfigured
              ? "Telegram attivo"
              : "Configura promemoria Telegram"}
          </button>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <button
          onClick={() => onNavigate("terapie")}
          className="rounded-2xl border border-[#d5e0d7] bg-white p-5 text-left shadow-xs transition hover:border-[#5e826b]"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[#5a6e61]">Terapie oggi</span>
            <Pill className="h-5 w-5 text-[#5e826b]" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-[#1f2f25]">
            {takenCount} / {scheduledDoses.length}
          </p>
          <p className="mt-1 text-xs text-[#5a6e61]">dosi programmate assunte</p>
        </button>

        <button
          onClick={() => onNavigate("calendario")}
          className="rounded-2xl border border-[#d5e0d7] bg-white p-5 text-left shadow-xs transition hover:border-[#5e826b]"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[#5a6e61]">Prossimi controlli</span>
            <Calendar className="h-5 w-5 text-[#5e826b]" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-[#1f2f25]">
            {data.upcomingAppointments.length}
          </p>
          <p className="mt-1 text-xs text-[#5a6e61]">
            {data.upcomingAppointments[0]
              ? `Prossimo: ${data.upcomingAppointments[0].appointment_date}`
              : "Nessun controllo in agenda"}
          </p>
        </button>

        <button
          onClick={() => onNavigate("spese")}
          className="rounded-2xl border border-[#d5e0d7] bg-white p-5 text-left shadow-xs transition hover:border-[#5e826b]"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[#5a6e61]">Spese del mese</span>
            <Receipt className="h-5 w-5 text-[#5e826b]" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-[#1f2f25]">
            € {data.monthlyExpenses.total.toFixed(2)}
          </p>
          <p className="mt-1 text-xs text-[#5a6e61]">
            {data.monthlyExpenses.count} voci registrate questo mese
          </p>
        </button>
      </div>

      {/* Main Grid: Today's Meds + Check-in */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Today's Medications */}
        <div className="rounded-2xl border border-[#d5e0d7] bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-base font-semibold text-[#1f2f25]">
              <Pill className="h-4 w-4 text-[#5e826b]" />
              Terapie e orari di oggi
            </h3>
            <button
              onClick={() => onNavigate("terapie")}
              className="text-xs font-medium text-[#5e826b] hover:underline"
            >
              Gestisci
            </button>
          </div>

          {scheduledDoses.length === 0 ? (
            <div className="rounded-xl bg-[#f4f7f4] p-4 text-sm text-[#5a6e61]">
              Nessuna terapia programmata. Aggiungi farmaci o integratori nella sezione{" "}
              <button
                onClick={() => onNavigate("terapie")}
                className="font-medium text-[#5e826b] underline"
              >
                Terapie
              </button>
              .
            </div>
          ) : (
            <div className="space-y-2.5">
              {scheduledDoses.map((item) => (
                <button
                  key={`${item.med.id}-${item.time}`}
                  onClick={() => void toggleDose(item.med.id, item.time, item.taken)}
                  className={`flex w-full items-center justify-between rounded-xl border p-3 text-left transition ${
                    item.taken
                      ? "border-[#bfd4c4] bg-[#e8efe9]/70"
                      : "border-[#d5e0d7] bg-white hover:bg-[#f4f7f4]"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {item.taken ? (
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-[#5e826b]" />
                    ) : (
                      <Circle className="h-5 w-5 shrink-0 text-[#9db3a4]" />
                    )}
                    <div>
                      <p
                        className={`text-sm font-medium ${
                          item.taken ? "line-through text-[#5a6e61]" : "text-[#1f2f25]"
                        }`}
                      >
                        {item.med.name}
                      </p>
                      {item.med.dosage && (
                        <p className="text-xs text-[#5a6e61]">{item.med.dosage}</p>
                      )}
                    </div>
                  </div>
                  <span className="rounded-lg bg-[#e8efe9] px-2.5 py-1 text-xs font-semibold text-[#4b6b57]">
                    {item.time}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Daily Check-in */}
        <div className="rounded-2xl border border-[#d5e0d7] bg-white p-5 shadow-xs">
          <h3 className="mb-4 flex items-center gap-2 text-base font-semibold text-[#1f2f25]">
            <HeartPulse className="h-4 w-4 text-[#5e826b]" />
            Come ti senti oggi?
          </h3>
          <form onSubmit={saveSymptom} className="space-y-4">
            <div>
              <div className="flex justify-between text-xs font-medium text-[#5a6e61]">
                <span>Livello dolore pelvico (0 - 10)</span>
                <span className="font-semibold text-[#1f2f25]">{pain}/10</span>
              </div>
              <input
                type="range"
                min={0}
                max={10}
                value={pain}
                onChange={(e) => setPain(Number(e.target.value))}
                className="mt-1.5 w-full accent-[#5e826b]"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium text-[#5a6e61]">
                <span>Livello energia (1 - 10)</span>
                <span className="font-semibold text-[#1f2f25]">{energy}/10</span>
              </div>
              <input
                type="range"
                min={1}
                max={10}
                value={energy}
                onChange={(e) => setEnergy(Number(e.target.value))}
                className="mt-1.5 w-full accent-[#5e826b]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#5a6e61]">
                Note del giorno (sintomi, ciclo, stanchezza)
              </label>
              <textarea
                rows={2}
                value={symptomNotes}
                onChange={(e) => setSymptomNotes(e.target.value)}
                placeholder="Es. leggero gonfiore dopo pranzo, riposo pomeridiano..."
                className="mt-1 w-full rounded-xl border border-[#d5e0d7] bg-[#f4f7f4]/50 px-3 py-2 text-sm focus:border-[#5e826b] focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-between">
              <button
                type="submit"
                disabled={savingSymptom}
                className="rounded-xl bg-[#5e826b] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#4b6b57] disabled:opacity-60"
              >
                {savingSymptom ? "Salvataggio..." : "Salva check-in"}
              </button>
              {savedBanner && (
                <span className="text-xs font-medium text-[#5e826b]">
                  Salvato per oggi ✓
                </span>
              )}
            </div>
          </form>
        </div>
      </div>

      {/* Upcoming Appointments & Quick Nutrition Tip */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#d5e0d7] bg-white p-5 shadow-xs">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-base font-semibold text-[#1f2f25]">
              <Calendar className="h-4 w-4 text-[#5e826b]" />
              Prossimi appuntamenti
            </h3>
            <button
              onClick={() => onNavigate("calendario")}
              className="text-xs font-medium text-[#5e826b] hover:underline"
            >
              Vedi calendario
            </button>
          </div>
          {data.upcomingAppointments.length === 0 ? (
            <p className="text-sm text-[#5a6e61]">
              Nessuna visita o controllo programmato.
            </p>
          ) : (
            <ul className="space-y-2.5">
              {data.upcomingAppointments.map((a) => (
                <li
                  key={a.id}
                  className="flex items-center justify-between rounded-xl bg-[#f4f7f4] px-3.5 py-2.5"
                >
                  <div>
                    <p className="text-sm font-medium text-[#1f2f25]">{a.title}</p>
                    <p className="text-xs text-[#5a6e61]">
                      {a.category}
                      {a.doctor ? ` • ${a.doctor}` : ""}
                    </p>
                  </div>
                  <div className="text-right text-xs font-medium text-[#4b6b57]">
                    <p>{a.appointment_date}</p>
                    <p>{a.appointment_time}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-[#d5e0d7] bg-[#e8efe9]/60 p-5 shadow-xs">
          <div>
            <h3 className="flex items-center gap-2 text-base font-semibold text-[#1f2f25]">
              <Sparkles className="h-4 w-4 text-[#5e826b]" />
              Suggerimento di benessere
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#394d40]">
              Piccoli gesti quotidiani aiutano a gestire l&apos;infiammazione: idratazione
              costante, tisane calde (camomilla, zenzero, melissa) e pasti ricchi di
              Omega-3 e verdure a foglia verde.
            </p>
          </div>
          <button
            onClick={() => onNavigate("nutrizione")}
            className="mt-4 self-start rounded-xl border border-[#5e826b] bg-white px-4 py-2 text-xs font-semibold text-[#5e826b] transition hover:bg-[#5e826b] hover:text-white"
          >
            Esplora alimenti e ricette →
          </button>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import {
  Bell,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Plus,
  Trash2,
  User,
} from "lucide-react";
import type { Appointment } from "@/types/salvia";

const CATEGORIES = [
  "Visita ginecologica",
  "Ecografia",
  "Risonanza Magnetica",
  "Analisi del sangue",
  "Nutrizionista",
  "Fisioterapia pelvica",
  "Altro",
];

export function CalendarView() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth()); // 0-11

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [date, setDate] = useState(now.toISOString().slice(0, 10));
  const [time, setTime] = useState("09:30");
  const [doctor, setDoctor] = useState("");
  const [location, setLocation] = useState("");
  const [notes, setNotes] = useState("");
  const [notifyTelegram, setNotifyTelegram] = useState(true);
  const [notifyHours, setNotifyHours] = useState(24);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch("/api/appointments");
      if (res.ok) {
        const json = (await res.json()) as { appointments: Appointment[] };
        setAppointments(json.appointments);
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
    const res = await fetch("/api/appointments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        category,
        appointment_date: date,
        appointment_time: time,
        doctor,
        location,
        notes,
        notify_telegram: notifyTelegram,
        notify_hours_before: notifyHours,
      }),
    });
    if (res.ok) {
      setTitle("");
      setDoctor("");
      setLocation("");
      setNotes("");
      setShowForm(false);
      await load();
    }
  }

  async function handleDelete(id: number) {
    await fetch(`/api/appointments?id=${id}`, { method: "DELETE" });
    await load();
  }

  // Build calendar grid
  const firstDay = new Date(viewYear, viewMonth, 1);
  const startWeekday = (firstDay.getDay() + 6) % 7; // Monday = 0
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const monthPrefix = `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}`;

  const cells: Array<number | null> = [];
  for (let i = 0; i < startWeekday; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  function prevMonth() {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  }

  function nextMonth() {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  }

  const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleDateString("it-IT", {
    month: "long",
    year: "numeric",
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-[#1f2f25]">
            Calendario controlli e visite
          </h2>
          <p className="text-sm text-[#5a6e61]">
            Pianifica visite, ecografie ed esami con promemoria su Telegram.
          </p>
        </div>
        <button
          onClick={() => setShowForm((s) => !s)}
          className="inline-flex items-center gap-2 rounded-xl bg-[#5e826b] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#4b6b57]"
        >
          <Plus className="h-4 w-4" />
          Nuovo controllo
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleAdd}
          className="rounded-2xl border border-[#d5e0d7] bg-white p-5 shadow-xs space-y-4"
        >
          <h3 className="text-base font-semibold text-[#1f2f25]">
            Aggiungi appuntamento
          </h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#5a6e61]">
                Titolo *
              </label>
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Es. Controllo ginecologico semestrale"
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
                {CATEGORIES.map((c) => (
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
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#d5e0d7] px-3 py-2 text-sm focus:border-[#5e826b] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5a6e61]">
                Orario
              </label>
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#d5e0d7] px-3 py-2 text-sm focus:border-[#5e826b] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5a6e61]">
                Medico / Specialista
              </label>
              <input
                value={doctor}
                onChange={(e) => setDoctor(e.target.value)}
                placeholder="Es. Dott.ssa Rossi"
                className="mt-1 w-full rounded-xl border border-[#d5e0d7] px-3 py-2 text-sm focus:border-[#5e826b] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5a6e61]">
                Centro / Luogo
              </label>
              <input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Es. Centro Endometriosi / Ospedale"
                className="mt-1 w-full rounded-xl border border-[#d5e0d7] px-3 py-2 text-sm focus:border-[#5e826b] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#5a6e61]">
              Note (es. preparazione esame, domande da fare)
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#d5e0d7] px-3 py-2 text-sm focus:border-[#5e826b] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-4 rounded-xl bg-[#f4f7f4] p-3">
            <label className="inline-flex items-center gap-2 text-sm text-[#1f2f25]">
              <input
                type="checkbox"
                checked={notifyTelegram}
                onChange={(e) => setNotifyTelegram(e.target.checked)}
                className="h-4 w-4 accent-[#5e826b]"
              />
              Invia promemoria su Telegram
            </label>
            {notifyTelegram && (
              <select
                value={notifyHours}
                onChange={(e) => setNotifyHours(Number(e.target.value))}
                className="rounded-lg border border-[#d5e0d7] bg-white px-2.5 py-1 text-xs"
              >
                <option value={2}>2 ore prima</option>
                <option value={12}>12 ore prima</option>
                <option value={24}>24 ore prima</option>
                <option value={48}>48 ore prima</option>
              </select>
            )}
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
              Salva controllo
            </button>
          </div>
        </form>
      )}

      {/* Monthly Calendar Grid */}
      <div className="rounded-2xl border border-[#d5e0d7] bg-white p-5 shadow-xs">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-base font-semibold capitalize text-[#1f2f25]">
            {monthLabel}
          </h3>
          <div className="flex gap-1">
            <button
              onClick={prevMonth}
              className="rounded-lg border border-[#d5e0d7] p-1.5 text-[#5a6e61] hover:bg-[#f4f7f4]"
              aria-label="Mese precedente"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={nextMonth}
              className="rounded-lg border border-[#d5e0d7] p-1.5 text-[#5a6e61] hover:bg-[#f4f7f4]"
              aria-label="Mese successivo"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-[#5a6e61]">
          {["Lun", "Mar", "Mer", "Gio", "Ven", "Sab", "Dom"].map((d) => (
            <div key={d} className="py-1">
              {d}
            </div>
          ))}
        </div>
        <div className="mt-1 grid grid-cols-7 gap-1">
          {cells.map((day, idx) => {
            if (!day) {
              return <div key={`empty-${idx}`} className="h-16 rounded-lg bg-[#f4f7f4]/40" />;
            }
            const iso = `${monthPrefix}-${String(day).padStart(2, "0")}`;
            const dayAppts = appointments.filter((a) => a.appointment_date === iso);
            return (
              <div
                key={iso}
                className={`min-h-16 rounded-lg border p-1.5 text-xs ${
                  dayAppts.length > 0
                    ? "border-[#9dbba7] bg-[#e8efe9]/70"
                    : "border-[#edf2ee] bg-white"
                }`}
              >
                <div className="font-semibold text-[#1f2f25]">{day}</div>
                <div className="mt-1 space-y-0.5">
                  {dayAppts.slice(0, 2).map((a) => (
                    <div
                      key={a.id}
                      className="truncate rounded bg-[#5e826b] px-1 py-0.5 text-[10px] font-medium text-white"
                      title={`${a.appointment_time} ${a.title}`}
                    >
                      {a.appointment_time} {a.title}
                    </div>
                  ))}
                  {dayAppts.length > 2 && (
                    <div className="text-[10px] text-[#4b6b57]">
                      +{dayAppts.length - 2} altri
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Appointments List */}
      <div className="rounded-2xl border border-[#d5e0d7] bg-white p-5 shadow-xs">
        <h3 className="mb-3 flex items-center gap-2 text-base font-semibold text-[#1f2f25]">
          <CalendarIcon className="h-4 w-4 text-[#5e826b]" />
          Elenco controlli
        </h3>
        {loading ? (
          <p className="text-sm text-[#5a6e61]">Caricamento...</p>
        ) : appointments.length === 0 ? (
          <p className="text-sm text-[#5a6e61]">
            Nessun appuntamento inserito.
          </p>
        ) : (
          <div className="space-y-3">
            {appointments.map((a) => (
              <div
                key={a.id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-[#d5e0d7] p-4 sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-lg bg-[#e8efe9] px-2.5 py-0.5 text-xs font-semibold text-[#4b6b57]">
                      {a.appointment_date} • {a.appointment_time}
                    </span>
                    <span className="rounded-lg bg-[#f4f7f4] px-2 py-0.5 text-xs text-[#5a6e61]">
                      {a.category}
                    </span>
                    {a.notify_telegram && (
                      <span className="inline-flex items-center gap-1 text-xs text-[#5e826b]">
                        <Bell className="h-3 w-3" /> -{a.notify_hours_before}h
                      </span>
                    )}
                  </div>
                  <p className="font-semibold text-[#1f2f25]">{a.title}</p>
                  <div className="flex flex-wrap gap-3 text-xs text-[#5a6e61]">
                    {a.doctor && (
                      <span className="inline-flex items-center gap-1">
                        <User className="h-3.5 w-3.5" /> {a.doctor}
                      </span>
                    )}
                    {a.location && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" /> {a.location}
                      </span>
                    )}
                  </div>
                  {a.notes && <p className="text-xs text-[#5a6e61]">{a.notes}</p>}
                </div>

                <button
                  onClick={() => void handleDelete(a.id)}
                  className="self-start rounded-lg p-2 text-[#8a6d6d] transition hover:bg-red-50 hover:text-red-600 sm:self-center"
                  title="Elimina controllo"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

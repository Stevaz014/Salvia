"use client";

import { useEffect, useState } from "react";
import { ExternalLink, FileText, Plus, Trash2, Upload } from "lucide-react";
import type { Exam } from "@/types/salvia";

const EXAM_CATEGORIES = [
  "Ecografia",
  "Risonanza Magnetica",
  "Analisi del sangue",
  "Referto visita",
  "Altro",
];

export function ExamsView() {
  const [exams, setExams] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [filterCat, setFilterCat] = useState("Tutte");

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(EXAM_CATEGORIES[0]);
  const [examDate, setExamDate] = useState(new Date().toISOString().slice(0, 10));
  const [facility, setFacility] = useState("");
  const [notes, setNotes] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    try {
      const res = await fetch("/api/exams");
      if (res.ok) {
        const json = (await res.json()) as { exams: Exam[] };
        setExams(json.exams);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    if (!file) {
      setError("Seleziona un file PDF o immagine.");
      return;
    }
    setUploading(true);
    setError("");
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("title", title);
      formData.append("category", category);
      formData.append("exam_date", examDate);
      formData.append("facility", facility);
      formData.append("notes", notes);

      const res = await fetch("/api/exams", {
        method: "POST",
        body: formData,
      });
      if (!res.ok) {
        const errJson = (await res.json()) as { error?: string };
        setError(errJson.error || "Errore durante il caricamento");
        return;
      }
      setTitle("");
      setFacility("");
      setNotes("");
      setFile(null);
      setShowForm(false);
      await load();
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete(id: number) {
    await fetch(`/api/exams?id=${id}`, { method: "DELETE" });
    await load();
  }

  const filtered =
    filterCat === "Tutte" ? exams : exams.filter((e) => e.category === filterCat);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-[#1f2f25]">
            Archivio esami e referti
          </h2>
          <p className="text-sm text-[#5a6e61]">
            Carica PDF, ecografie, risonanze e analisi per averli sempre a portata di mano.
          </p>
        </div>
        <button
          onClick={() => setShowForm((s) => !s)}
          className="inline-flex items-center gap-2 rounded-xl bg-[#5e826b] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#4b6b57]"
        >
          <Plus className="h-4 w-4" />
          Carica esame
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleUpload}
          className="space-y-4 rounded-2xl border border-[#d5e0d7] bg-white p-5 shadow-xs"
        >
          <h3 className="text-base font-semibold text-[#1f2f25]">
            Carica nuovo referto
          </h3>
          {error && (
            <div className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#5a6e61]">
                Titolo esame *
              </label>
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Es. Ecografia pelvica transvaginale"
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
                {EXAM_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5a6e61]">
                Data esame *
              </label>
              <input
                type="date"
                required
                value={examDate}
                onChange={(e) => setExamDate(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#d5e0d7] px-3 py-2 text-sm focus:border-[#5e826b] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5a6e61]">
                Struttura / Laboratorio
              </label>
              <input
                value={facility}
                onChange={(e) => setFacility(e.target.value)}
                placeholder="Es. Ospedale / Poliambulatorio"
                className="mt-1 w-full rounded-xl border border-[#d5e0d7] px-3 py-2 text-sm focus:border-[#5e826b] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#5a6e61]">
              File referto (PDF, JPG, PNG — max 20 MB) *
            </label>
            <label className="mt-1 flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[#c5d4c8] bg-[#f4f7f4]/60 p-4 text-sm text-[#5a6e61] hover:border-[#5e826b]">
              <Upload className="h-4 w-4 text-[#5e826b]" />
              <span>{file ? file.name : "Clicca per scegliere un file"}</span>
              <input
                type="file"
                accept=".pdf,image/*"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="hidden"
              />
            </label>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#5a6e61]">
              Note / Esito sintetico
            </label>
            <textarea
              rows={2}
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
              disabled={uploading}
              className="rounded-xl bg-[#5e826b] px-4 py-2 text-sm font-medium text-white hover:bg-[#4b6b57] disabled:opacity-60"
            >
              {uploading ? "Caricamento..." : "Salva referto"}
            </button>
          </div>
        </form>
      )}

      {/* Filter pills */}
      <div className="flex flex-wrap gap-2">
        {["Tutte", ...EXAM_CATEGORIES].map((cat) => (
          <button
            key={cat}
            onClick={() => setFilterCat(cat)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
              filterCat === cat
                ? "bg-[#5e826b] text-white"
                : "border border-[#d5e0d7] bg-white text-[#5a6e61] hover:bg-[#e8efe9]"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Exams list */}
      <div className="space-y-3">
        {loading ? (
          <p className="text-sm text-[#5a6e61]">Caricamento esami...</p>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-[#d5e0d7] bg-white p-6 text-center text-sm text-[#5a6e61]">
            Nessun referto presente in questa categoria.
          </div>
        ) : (
          filtered.map((exam) => (
            <div
              key={exam.id}
              className="flex flex-col justify-between gap-3 rounded-2xl border border-[#d5e0d7] bg-white p-4 shadow-xs sm:flex-row sm:items-center"
            >
              <div className="flex items-start gap-3">
                <div className="rounded-xl bg-[#e8efe9] p-2.5 text-[#5e826b]">
                  <FileText className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-[#4b6b57]">
                      {exam.exam_date}
                    </span>
                    <span className="rounded-md bg-[#f4f7f4] px-2 py-0.5 text-xs text-[#5a6e61]">
                      {exam.category}
                    </span>
                  </div>
                  <p className="mt-0.5 font-semibold text-[#1f2f25]">{exam.title}</p>
                  <p className="text-xs text-[#5a6e61]">
                    {exam.original_name} ({(exam.file_size / 1024).toFixed(0)} KB)
                    {exam.facility ? ` • ${exam.facility}` : ""}
                  </p>
                  {exam.notes && (
                    <p className="mt-1 text-xs text-[#5a6e61]">{exam.notes}</p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-center">
                <a
                  href={`/api/exams/${exam.id}/file`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#5e826b] px-3 py-1.5 text-xs font-medium text-[#5e826b] transition hover:bg-[#5e826b] hover:text-white"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Apri
                </a>
                <button
                  onClick={() => void handleDelete(exam.id)}
                  className="rounded-lg p-2 text-[#8a6d6d] transition hover:bg-red-50 hover:text-red-600"
                  title="Elimina esame"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

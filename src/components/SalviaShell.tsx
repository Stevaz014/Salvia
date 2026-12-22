"use client";

import { useEffect, useState } from "react";
import {
  Calendar,
  FileText,
  Home,
  Leaf,
  Lock,
  LogOut,
  Pill,
  Receipt,
  Salad,
  Settings,
} from "lucide-react";
import { DashboardView } from "./views/DashboardView";
import { CalendarView } from "./views/CalendarView";
import { ExamsView } from "./views/ExamsView";
import { MedicationsView } from "./views/MedicationsView";
import { ExpensesView } from "./views/ExpensesView";
import { NutritionView } from "./views/NutritionView";
import { SettingsView } from "./views/SettingsView";

const NAV_ITEMS = [
  { id: "oggi", label: "Oggi", icon: Home },
  { id: "calendario", label: "Calendario", icon: Calendar },
  { id: "esami", label: "Esami", icon: FileText },
  { id: "terapie", label: "Terapie", icon: Pill },
  { id: "spese", label: "Spese", icon: Receipt },
  { id: "nutrizione", label: "Nutrizione", icon: Salad },
  { id: "impostazioni", label: "Impostazioni", icon: Settings },
];

export function SalviaShell() {
  const [activeTab, setActiveTab] = useState("oggi");
  const [authChecked, setAuthChecked] = useState(false);
  const [pinEnabled, setPinEnabled] = useState(false);
  const [authenticated, setAuthenticated] = useState(true);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState("");

  async function checkAuth() {
    try {
      const res = await fetch("/api/auth");
      if (res.ok) {
        const json = (await res.json()) as {
          pinEnabled: boolean;
          authenticated: boolean;
        };
        setPinEnabled(json.pinEnabled);
        setAuthenticated(json.authenticated);
      }
    } finally {
      setAuthChecked(true);
    }
  }

  useEffect(() => {
    void checkAuth();
  }, []);

  async function handleUnlock(e: React.FormEvent) {
    e.preventDefault();
    setPinError("");
    const res = await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pin: pinInput }),
    });
    if (!res.ok) {
      setPinError("PIN o password non corretti.");
      return;
    }
    setPinInput("");
    setAuthenticated(true);
  }

  async function handleLogout() {
    await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "logout" }),
    });
    setAuthenticated(false);
  }

  if (!authChecked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f4f7f4] text-[#5a6e61]">
        <div className="flex items-center gap-2 text-sm font-medium">
          <Leaf className="h-5 w-5 animate-pulse text-[#5e826b]" />
          Avvio di Salvia...
        </div>
      </div>
    );
  }

  if (pinEnabled && !authenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f4f7f4] p-4">
        <form
          onSubmit={handleUnlock}
          className="w-full max-w-sm space-y-5 rounded-3xl border border-[#d5e0d7] bg-white p-7 shadow-sm"
        >
          <div className="flex flex-col items-center text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#5e826b] text-white">
              <Leaf className="h-6 w-6" />
            </div>
            <h1 className="mt-3 text-xl font-semibold text-[#1f2f25]">Salvia</h1>
            <p className="mt-1 text-xs text-[#5a6e61]">
              Inserisci il tuo PIN per accedere ai dati personali
            </p>
          </div>

          {pinError && (
            <div className="rounded-xl bg-red-50 p-2.5 text-center text-xs text-red-700">
              {pinError}
            </div>
          )}

          <div className="relative">
            <Lock className="absolute left-3 top-2.5 h-4 w-4 text-[#9db3a4]" />
            <input
              type="password"
              required
              autoFocus
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="PIN o password"
              className="w-full rounded-xl border border-[#d5e0d7] py-2 pl-9 pr-3 text-sm focus:border-[#5e826b] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-[#5e826b] py-2.5 text-sm font-medium text-white transition hover:bg-[#4b6b57]"
          >
            Sblocca
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f4f7f4] text-[#1f2f25] md:flex">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:justify-between md:border-r md:border-[#d5e0d7] md:bg-white md:p-5">
        <div>
          <div className="flex items-center gap-3 px-2 py-1">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#5e826b] text-white shadow-xs">
              <Leaf className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-[#1f2f25]">
                Salvia
              </h1>
              <p className="text-[11px] text-[#5a6e61]">
                Endometriosi &amp; Adenomiosi
              </p>
            </div>
          </div>

          <nav className="mt-8 space-y-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                    active
                      ? "bg-[#5e826b] text-white shadow-xs"
                      : "text-[#5a6e61] hover:bg-[#e8efe9] hover:text-[#1f2f25]"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3 border-t border-[#edf2ee] pt-4">
          {pinEnabled && (
            <button
              onClick={() => void handleLogout()}
              className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-[#5a6e61] hover:bg-[#f4f7f4]"
            >
              <LogOut className="h-4 w-4" />
              Blocca sessione
            </button>
          )}
          <p className="px-2 text-[11px] text-[#7c8f82]">
            I tuoi dati restano privati sul tuo server Docker.
          </p>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-[#d5e0d7] bg-white/95 px-4 py-3 backdrop-blur md:hidden">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#5e826b] text-white">
            <Leaf className="h-4 w-4" />
          </div>
          <span className="font-bold text-[#1f2f25]">Salvia</span>
        </div>
        {pinEnabled && (
          <button
            onClick={() => void handleLogout()}
            className="rounded-lg p-1.5 text-[#5a6e61] hover:bg-[#f4f7f4]"
            title="Blocca"
          >
            <LogOut className="h-4 w-4" />
          </button>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 px-4 py-6 pb-24 md:px-8 md:py-8 md:pb-8">
        <div className="mx-auto max-w-5xl">
          {activeTab === "oggi" && <DashboardView onNavigate={setActiveTab} />}
          {activeTab === "calendario" && <CalendarView />}
          {activeTab === "esami" && <ExamsView />}
          {activeTab === "terapie" && <MedicationsView />}
          {activeTab === "spese" && <ExpensesView />}
          {activeTab === "nutrizione" && <NutritionView />}
          {activeTab === "impostazioni" && <SettingsView />}
        </div>
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 z-20 flex justify-around border-t border-[#d5e0d7] bg-white px-1 py-1.5 md:hidden">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center gap-0.5 rounded-lg px-2 py-1 text-[10px] font-medium ${
                active ? "text-[#5e826b]" : "text-[#7c8f82]"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

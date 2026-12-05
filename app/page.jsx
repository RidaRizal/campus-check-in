"use client";

import { useState } from "react";
import { CalendarDays, ClipboardPenLine } from "lucide-react";
import { CheckInForm, Suggestion } from "./check-in-form";
import { WeeklyPatterns } from "./patterns";
import { useCheckIns } from "./workspace";

export default function Home() {
  const { entries, ready, saveEntries } = useCheckIns();
  const [saved, setSaved] = useState(false);

  function addEntry(draft) {
    const entry = { ...draft, id: crypto.randomUUID(), createdAt: new Date().toISOString() };
    const success = saveEntries([entry, ...entries]);
    setSaved(success);
    return success;
  }

  return (
    <>
      <section className="hero relative isolate overflow-hidden rounded-[1.65rem] px-6 py-9 sm:px-10 sm:py-12">
        <div className="hero-art" aria-hidden="true"><i /><i /><i /><i /><i /></div>
        <div className="relative max-w-[35rem]">
          <p className="flex items-center gap-2 text-sm font-semibold text-[#d4e7c4]"><CalendarDays size={15} /> Daily check-in</p>
          <h1 className="display mt-3 text-[2.65rem] leading-[1.02] sm:text-6xl">Pause for a moment.</h1>
          <p className="mt-3 max-w-sm text-base leading-relaxed text-[#e0eadf]">A little space to reflect on how college life feels today.</p>
        </div>
      </section>
      <div className="mt-5 grid items-start gap-5 lg:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)]">
        <section className="panel">
          <div className="flex items-center gap-3">
            <span className="icon-tile bg-[#e8f0e4] text-[#397650]"><ClipboardPenLine size={20} /></span>
            <h2 className="section-title">Today’s check-in</h2>
          </div>
          <CheckInForm onSave={addEntry} />
          {saved && <p role="status" className="mt-3 text-sm font-semibold text-[#397650]">Check-in saved.</p>}
        </section>
        <aside className="grid gap-5 sm:grid-cols-2 lg:grid-cols-1" aria-label="Check-in insights">
          <Suggestion key={entries[0]?.id ?? "empty"} entry={entries[0]} />
          <WeeklyPatterns entries={entries} ready={ready} />
        </aside>
      </div>
    </>
  );
}

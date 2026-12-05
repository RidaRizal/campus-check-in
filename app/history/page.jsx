"use client";

import Link from "next/link";
import { useState } from "react";
import { BookOpen, Pencil, Trash2 } from "lucide-react";
import { CheckInForm } from "../check-in-form";
import { moods } from "../data";
import { WeeklyPatterns } from "../patterns";
import { useCheckIns } from "../workspace";

export default function History() {
  const { entries, ready, saveEntries } = useCheckIns();
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [status, setStatus] = useState("");

  function update(id, draft) {
    if (!saveEntries(entries.map((entry) => entry.id === id ? draft : entry))) return false;
    setEditing(null);
    setStatus("Check-in updated.");
    return true;
  }

  function remove(id) {
    if (!saveEntries(entries.filter((entry) => entry.id !== id))) return;
    setDeleting(null);
    setStatus("Check-in deleted.");
  }

  return (
    <>
      <header className="hero rounded-[1.65rem] px-6 py-9 sm:px-10 sm:py-12">
        <p className="flex items-center gap-2 text-sm font-semibold text-[#d4e7c4]"><BookOpen size={16} /> Your journal</p>
        <h1 className="display mt-3 text-[2.65rem] leading-[1.02] sm:text-6xl">My history</h1>
        <p className="mt-3 text-base text-[#e0eadf]">Look back at your check-ins and notice what keeps coming up.</p>
      </header>
      <div className="mt-5 grid items-start gap-5 lg:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)]">
        <section className="space-y-4" aria-label="Saved check-ins">
          {status && <p role="status" className="text-sm font-semibold text-[#397650]">{status}</p>}
          {!ready && <p className="panel muted">Loading your check-ins…</p>}
          {ready && !entries.length && <div className="panel">
            <h2 className="section-title">No check-ins yet</h2>
            <Link href="/" className="button primary mt-4 inline-flex">Start a check-in</Link>
          </div>}
          {entries.map((entry) => (
            <article className="panel" key={entry.id}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="section-title"><span aria-hidden="true">{moods.find(({ label }) => label === entry.mood)?.emoji}</span> {entry.mood}</h2>
                  <p className="muted mt-1 text-sm"><time dateTime={entry.createdAt} suppressHydrationWarning>{new Date(entry.createdAt).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}</time> · Stress {entry.stress}/5</p>
                </div>
                {editing !== entry.id && <div className="flex gap-2">
                  <button className="button secondary" type="button" onClick={() => { setEditing(entry.id); setDeleting(null); setStatus(""); }}><Pencil size={15} /> Edit</button>
                  <button className="button secondary" type="button" onClick={() => { setDeleting(entry.id); setEditing(null); setStatus(""); }}><Trash2 size={15} /> Delete</button>
                </div>}
              </div>
              {editing === entry.id ? <CheckInForm initial={entry} onSave={(draft) => update(entry.id, draft)} onCancel={() => setEditing(null)} /> : <>
                {entry.tags.length > 0 && <ul className="mt-3 flex flex-wrap gap-2">{entry.tags.map((tag) => <li key={tag} className="tag">{tag}</li>)}</ul>}
                {entry.note && <p className="mt-4 whitespace-pre-wrap break-words">{entry.note}</p>}
              </>}
              {deleting === entry.id && <div className="mt-4 rounded-xl bg-[#fff4ee] p-4">
                <p className="mb-3 text-sm">Delete this check-in permanently?</p>
                <div className="flex flex-wrap gap-2">
                  <button type="button" className="button danger" onClick={() => remove(entry.id)}>Delete check-in</button>
                  <button type="button" className="button secondary" onClick={() => setDeleting(null)}>Cancel</button>
                </div>
              </div>}
            </article>
          ))}
        </section>
        <WeeklyPatterns entries={entries} ready={ready} />
      </div>
    </>
  );
}

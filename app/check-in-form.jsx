"use client";

import { useState } from "react";
import { Check, Save, Sparkles } from "lucide-react";
import { emptyEntry, moods, tags } from "./data";
import { useCheckIns } from "./workspace";

export function CheckInForm({ initial = emptyEntry, onSave, onCancel }) {
  const [entry, setEntry] = useState(initial);
  const [error, setError] = useState("");
  const { ready } = useCheckIns();

  function change(field, value) {
    setEntry((previous) => ({ ...previous, [field]: value }));
    setError("");
  }

  function submit(event) {
    event.preventDefault();
    if (!entry.mood) {
      setError("Choose a mood to save your check-in.");
      document.getElementById("mood-0")?.focus();
      return;
    }
    if (onSave({ ...entry, note: entry.note.trim() }) && !onCancel) setEntry(emptyEntry);
  }

  return (
    <form onSubmit={submit} className="mt-6 space-y-6">
      <fieldset>
        <legend className="field-title">How are you feeling?</legend>
        <div className="mt-2.5 grid grid-cols-5 gap-1.5 sm:gap-2.5">
          {moods.map(({ label, emoji }, index) => (
            <label key={label} className="mood">
              <input id={`mood-${index}`} type="radio" name="mood" className="sr-only" checked={entry.mood === label}
                onChange={() => change("mood", label)} />
              <span aria-hidden="true" className="text-[1.55rem] sm:text-[1.9rem]">{emoji}</span>
              <span>{label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="border-t border-[#edf0e9] pt-5">
        <div className="flex items-center justify-between gap-3">
          <label htmlFor="stress" className="field-title">How stressed are you?</label>
          <output htmlFor="stress" className="rounded-md bg-[#e8f0e4] px-2.5 py-1 text-sm font-semibold">{entry.stress} / 5</output>
        </div>
        <input id="stress" type="range" min="1" max="5" step="1" value={entry.stress}
          onChange={(event) => change("stress", Number(event.target.value))} className="mt-3 w-full accent-[#377452]" />
        <div className="mt-1 flex justify-between text-sm muted"><span>Low</span><span>High</span></div>
      </div>

      <fieldset className="border-t border-[#edf0e9] pt-5">
        <div className="flex flex-wrap items-baseline gap-x-2">
          <span id="tags-label" className="field-title">What’s on your mind?</span><span className="muted text-sm">Optional</span>
        </div>
        <div role="group" aria-labelledby="tags-label" className="mt-2.5 flex flex-wrap gap-2">
          {tags.map((tag) => {
            const chosen = entry.tags.includes(tag);
            return <button key={tag} type="button" aria-pressed={chosen} className="tag"
              onClick={() => change("tags", chosen ? entry.tags.filter((item) => item !== tag) : [...entry.tags, tag])}>
              {chosen && <Check size={13} />} {tag}
            </button>;
          })}
        </div>
      </fieldset>

      <div>
        <div className="flex flex-wrap items-baseline gap-x-2">
          <label className="field-title" htmlFor="note">Anything you’d like to add?</label><span className="muted text-sm">Optional</span>
        </div>
        <textarea id="note" value={entry.note} maxLength={500} rows={3}
          placeholder="Write a few words about your day…" className="note mt-2.5 w-full"
          onChange={(event) => change("note", event.target.value)} />
      </div>

      {error && <p role="alert" className="error">{error}</p>}
      <div className="flex flex-wrap gap-2">
        <button className="button primary" disabled={!ready}><Save size={17} /> {onCancel ? "Save changes" : "Save check-in"}</button>
        {onCancel && <button type="button" className="button secondary" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}

export function Suggestion({ entry }) {
  const [result, setResult] = useState({ status: "idle", message: "" });

  async function requestSuggestion() {
    setResult({ status: "loading", message: "" });
    try {
      const { mood, stress, tags } = entry;
      const response = await fetch("/api/suggestion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mood, stress, tags }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setResult({ status: "success", message: data.suggestion });
    } catch (error) {
      setResult({ status: "error", message: error.message || "Couldn’t load a suggestion. Try again." });
    }
  }

  return (
    <section className="panel ai-panel">
      <span className="icon-tile bg-[#e9e0f5] text-[#765a9b]"><Sparkles size={21} /></span>
      <h2 className="section-title mt-3">One small next step</h2>
      <p className="muted mt-2 leading-relaxed">Get an AI suggestion for one manageable thing you can do next.</p>
      <p className="muted mt-3 text-sm leading-relaxed">{entry ? "Your mood, stress level and tags are sent to Google Gemini. Your note stays in this browser." : "Save a check-in to get a suggestion."}</p>
      {result.message && <p className={result.status === "error" ? "error mt-4" : "mt-4 rounded-xl bg-white p-3 text-sm leading-relaxed"}
        role={result.status === "error" ? "alert" : "status"}>{result.message}</p>}
      <button type="button" className="button secondary mt-4 w-full" disabled={!entry || result.status === "loading"}
        onClick={requestSuggestion}><Sparkles size={16} /> {result.status === "loading" ? "Finding a next step…" : "Get AI suggestion"}</button>
    </section>
  );
}

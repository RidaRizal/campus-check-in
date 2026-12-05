"use client";

import { BarChart3 } from "lucide-react";
import { tags } from "./data";

export function WeeklyPatterns({ entries, ready }) {
  const start = new Date();
  start.setDate(start.getDate() - 6);
  start.setHours(0, 0, 0, 0);
  const recent = entries.filter((entry) => new Date(entry.createdAt) >= start);
  const rows = tags.map((tag) => ({ tag, count: recent.filter((entry) => entry.tags.includes(tag)).length }))
    .filter(({ count }) => count > 0).sort((a, b) => b.count - a.count);

  return (
    <section className="panel">
      <div className="flex items-center gap-3">
        <span className="icon-tile bg-[#e8f0e4] text-[#397650]"><BarChart3 size={20} /></span>
        <div><h2 className="section-title">Weekly patterns</h2><p className="muted mt-0.5 text-sm">Last 7 days</p></div>
      </div>
      {!ready ? <p className="muted mt-5 text-sm">Loading your check-ins…</p> : rows.length ? (
        <ul className="mt-5 space-y-3">
          {rows.map(({ tag, count }) => <li key={tag}>
            <div className="mb-1 flex justify-between text-sm"><span>{tag}</span><span>{count} of {recent.length}</span></div>
            <div className="h-2 overflow-hidden rounded-full bg-[#e8f0e4]" aria-hidden="true">
              <div className="h-full rounded-full bg-[#629568]" style={{ width: `${count / recent.length * 100}%` }} />
            </div>
          </li>)}
        </ul>
      ) : <p className="muted mt-5 rounded-xl bg-[#f6f8f3] p-3.5 text-sm leading-relaxed">Tags from your recent check-ins will appear here.</p>}
    </section>
  );
}

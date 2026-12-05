"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useState } from "react";
import { BookOpen, ClipboardPenLine, Leaf, LockKeyhole } from "lucide-react";

const CheckInContext = createContext(null);
const storageKey = "campus-check-in:v1";

export function useCheckIns() {
  return useContext(CheckInContext);
}

export function Workspace({ children }) {
  const [entries, setEntries] = useState([]);
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState("");
  const pathname = usePathname();

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
      if (!Array.isArray(stored)) throw new Error("Invalid history");
      setEntries(stored);
      setReady(true);
    } catch {
      setStorageError("Check-in storage could not be opened in this browser.");
    }
  }, []);

  function saveEntries(next) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      setEntries(next);
      setStorageError("");
      return true;
    } catch {
      setStorageError("Your changes could not be saved. Check your browser storage and try again.");
      return false;
    }
  }

  const nav = [
    { href: "/", label: "Check in", Icon: ClipboardPenLine },
    { href: "/history", label: "My history", Icon: BookOpen },
  ];

  return (
    <CheckInContext.Provider value={{ entries, ready, saveEntries }}>
      <header className="border-b border-[#e3e8df] bg-white">
        <div className="shell flex min-h-[72px] flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3">
          <Link href="/" className="flex items-center gap-2.5 font-bold tracking-tight">
            <span className="grid size-9 place-items-center rounded-xl bg-[#204c3d] text-white"><Leaf size={19} /></span>
            Campus Check-In
          </Link>
          <nav aria-label="Main navigation" className="flex gap-1">
            {nav.map(({ href, label, Icon }) => (
              <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined}
                className={`nav-link ${pathname === href ? "nav-active" : ""}`}>
                <Icon size={16} /> {label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <main className="shell py-7 sm:py-10">
        {storageError && <p className="error mb-4" role="alert">{storageError}</p>}
        {children}
        <footer className="mt-8 flex items-center justify-center gap-2 text-center text-sm text-[#54655a]">
          <LockKeyhole size={14} className="shrink-0" /> Your check-in history is stored in this browser.
        </footer>
      </main>
    </CheckInContext.Provider>
  );
}

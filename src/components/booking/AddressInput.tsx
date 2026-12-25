"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { AddressSearchResult, AddressSuggestion } from "@/lib/addressSearch";

const EMPTY: AddressSearchResult = { suggestions: [], attribution: "" };

async function post<T>(body: object, signal?: AbortSignal): Promise<T | null> {
  try {
    const res = await fetch("/api/address", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal,
    });
    return res.ok ? ((await res.json()) as T) : null;
  } catch {
    return null;
  }
}

/** Address box with suggestions. Typing an address by hand always works too. */
export default function AddressInput({
  id,
  value,
  onChange,
  invalid,
  describedBy,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  invalid?: boolean;
  describedBy?: string;
}) {
  const listId = useId();
  // What the guest last typed; null after picking, so a pick doesn't search again.
  const [query, setQuery] = useState<string | null>(null);
  const [results, setResults] = useState<AddressSearchResult>(EMPTY);
  const [active, setActive] = useState(-1);
  const [open, setOpen] = useState(false);
  const session = useRef<string | null>(null);
  const listBox = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const q = query?.trim() ?? "";
    if (q.length < 4) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      session.current ??= crypto.randomUUID();
      const found = await post<AddressSearchResult>(
        { q, session: session.current },
        controller.signal
      );
      if (controller.signal.aborted) return;
      setResults(found ?? EMPTY);
      setActive(-1);
    }, 300);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const showList = open && (query?.trim().length ?? 0) >= 4 && results.suggestions.length > 0;

  // On phones the running total is pinned to the bottom; keep the list above it.
  useEffect(() => {
    if (showList) listBox.current?.scrollIntoView({ block: "nearest" });
  }, [showList]);

  async function choose(s: AddressSuggestion) {
    onChange(s.text);
    setQuery(null);
    setResults(EMPTY);
    setOpen(false);
    if (s.id && session.current) {
      const full = await post<{ address: string | null }>({ id: s.id, session: session.current });
      if (full?.address) onChange(full.address.replace(/, USA$/, ""));
    }
    session.current = null;
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (!showList) return;
    const count = results.suggestions.length;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => (a + 1) % count);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => (a <= 0 ? count - 1 : a - 1));
    } else if (e.key === "Enter" && active >= 0) {
      e.preventDefault();
      void choose(results.suggestions[active]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  }

  return (
    <div className="relative">
      <input
        id={id}
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          setQuery(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={onKeyDown}
        placeholder="Start typing your address"
        className="input"
        autoComplete="off"
        role="combobox"
        aria-expanded={showList}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={showList && active >= 0 ? `${listId}-${active}` : undefined}
        aria-invalid={invalid}
        aria-describedby={describedBy}
      />
      {showList && (
        <div ref={listBox} className="scroll-mb-20 absolute inset-x-0 top-full z-30 mt-1 border border-gold bg-white shadow-md">
          <ul id={listId} role="listbox" aria-label="Address suggestions">
            {results.suggestions.map((s, i) => (
              <li
                key={s.id ?? s.text}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={i === active}
                // Keeps focus in the box, so its blur doesn't close the list first.
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => void choose(s)}
                className={`flex min-h-11 cursor-pointer items-center px-3 py-2 text-navy hover:bg-gold/15 ${
                  i === active ? "bg-gold/15" : ""
                }`}
              >
                {s.text}
              </li>
            ))}
          </ul>
          <p className="border-t border-gold/30 px-3 py-1.5 text-right text-xs text-navy/70">
            {results.attribution}
          </p>
        </div>
      )}
    </div>
  );
}

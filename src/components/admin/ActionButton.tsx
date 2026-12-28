"use client";

import { useState, useTransition } from "react";

/** An admin button that says when it's working, done, or failed. */
export default function ActionButton({
  action,
  fields,
  label,
  pendingLabel,
  doneMessage,
  confirmMessage,
  className,
  disabled = false,
}: {
  action: (formData: FormData) => Promise<void>;
  fields: Record<string, string>;
  label: string;
  pendingLabel: string;
  doneMessage: string;
  /** Asked before running, for anything that can't be undone. */
  confirmMessage?: string;
  className: string;
  disabled?: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);

  function run() {
    if (confirmMessage && !window.confirm(confirmMessage)) return;
    setResult(null);
    const formData = new FormData();
    for (const [name, value] of Object.entries(fields)) formData.set(name, value);
    startTransition(async () => {
      try {
        await action(formData);
        setResult({ ok: true, text: doneMessage });
      } catch {
        setResult({ ok: false, text: "That didn't work. Refresh the page and check before trying again." });
      }
    });
  }

  return (
    <div>
      <button
        type="button"
        onClick={run}
        disabled={pending || disabled}
        className={`${className} disabled:cursor-not-allowed disabled:opacity-50`}
      >
        {pending ? pendingLabel : label}
      </button>
      <p
        role="status"
        className={`mt-1 text-sm empty:hidden ${result?.ok ? "text-green-800" : "text-red-700"}`}
      >
        {result?.text}
      </p>
    </div>
  );
}

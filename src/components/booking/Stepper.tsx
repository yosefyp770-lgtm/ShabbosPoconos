"use client";

export default function Stepper({
  label,
  sublabel,
  value,
  onIncrement,
  onDecrement,
  incrementBlocked,
  decrementBlocked,
}: {
  label: string;
  sublabel?: string;
  value: number;
  onIncrement: () => void;
  onDecrement: () => void;
  incrementBlocked?: { ok: true } | { ok: false; reason: string };
  decrementBlocked?: { ok: true } | { ok: false; reason: string };
}) {
  const canInc = incrementBlocked?.ok ?? true;
  const canDec = decrementBlocked?.ok ?? true;

  return (
    <div className="py-3">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-navy font-medium">{label}</p>
          {sublabel && <p className="text-xs text-navy/50">{sublabel}</p>}
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onDecrement}
            disabled={!canDec}
            aria-label={`Decrease ${label}`}
            className="w-11 h-11 rounded-full border border-gold/50 text-navy text-lg flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed hover:bg-gold/10"
          >
            &minus;
          </button>
          <span className="w-6 text-center tabular-nums font-semibold text-navy">
            {value}
          </span>
          <button
            type="button"
            onClick={onIncrement}
            disabled={!canInc}
            aria-label={`Increase ${label}`}
            className="w-11 h-11 rounded-full border border-gold/50 text-navy text-lg flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed hover:bg-gold/10"
          >
            +
          </button>
        </div>
      </div>
      {!canInc && incrementBlocked && !incrementBlocked.ok && (
        <p className="text-xs text-gold-dark mt-1">{incrementBlocked.reason}</p>
      )}
    </div>
  );
}

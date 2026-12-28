"use client";

type Allowed = { ok: true } | { ok: false; reason: string };

export default function Stepper({
  label,
  sublabel,
  value,
  onIncrement,
  onDecrement,
  incrementBlocked,
  decrementBlocked,
  small = false,
  hideReason = false,
}: {
  label: string;
  sublabel?: string;
  value: number;
  onIncrement: () => void;
  onDecrement: () => void;
  incrementBlocked?: Allowed;
  decrementBlocked?: Allowed;
  /** Compact version for extras. The tap area stays 44px. */
  small?: boolean;
  /** Set when the page already explains the limit once for the whole room. */
  hideReason?: boolean;
}) {
  const canInc = incrementBlocked?.ok ?? true;
  const canDec = decrementBlocked?.ok ?? true;

  const circle = small
    ? "h-6 w-6 text-xs group-hover:bg-gold/10"
    : "h-11 w-11 text-lg group-hover:bg-gold/10";

  function button(kind: "Decrease" | "Increase", onClick: () => void, enabled: boolean) {
    return (
      <button
        type="button"
        onClick={onClick}
        disabled={!enabled}
        aria-label={`${kind} ${label}`}
        className="group flex h-11 w-11 items-center justify-center rounded-full disabled:cursor-not-allowed disabled:opacity-30"
      >
        <span
          className={`flex items-center justify-center rounded-full border border-gold/50 text-navy ${circle}`}
        >
          {kind === "Decrease" ? "\u2212" : "+"}
        </span>
      </button>
    );
  }

  return (
    <div className={small ? "" : "py-3"}>
      <div className={`flex items-center justify-between ${small ? "gap-1" : "gap-4"}`}>
        <div className={small ? "flex gap-1.5 text-xs" : ""}>
          <p className={small ? "text-navy" : "font-medium text-navy"}>{label}</p>
          {sublabel && <p className="text-xs text-navy/70">{sublabel}</p>}
        </div>
        <div className={`flex items-center ${small ? "" : "gap-3"}`}>
          {button("Decrease", onDecrement, canDec)}
          <span
            className={`text-center font-semibold tabular-nums text-navy ${small ? "w-3 text-xs" : "w-6"}`}
          >
            {value}
          </span>
          {button("Increase", onIncrement, canInc)}
        </div>
      </div>
      {!hideReason && !canInc && incrementBlocked && !incrementBlocked.ok && (
        <p className="mt-1 text-xs text-gold-dark">{incrementBlocked.reason}</p>
      )}
    </div>
  );
}

const STEPS = ["Rooms & Guests", "Your Details", "Review & Pay"];

export default function StepHeader({ step }: { step: 1 | 2 | 3 }) {
  return (
    <div className="flex items-center justify-center gap-2 sm:gap-6">
      {STEPS.map((label, i) => {
        const n = i + 1;
        const active = n === step;
        const done = n < step;
        return (
          <div key={label} className="flex items-center gap-2 sm:gap-3">
            <div
              className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold label ${
                active
                  ? "bg-gold text-navy"
                  : done
                  ? "bg-navy text-cream"
                  : "bg-cream border border-gold/40 text-navy/50"
              }`}
              aria-current={active ? "step" : undefined}
            >
              {n}
            </div>
            <span
              className={`label text-[11px] sm:text-xs hidden sm:inline ${
                active ? "text-navy" : "text-navy/50"
              }`}
            >
              {label}
            </span>
            {n < 3 && <div className="w-6 sm:w-10 h-px bg-gold/40" />}
          </div>
        );
      })}
    </div>
  );
}

import type { BookingStep } from "./useStepHistory";

const STEPS = ["Rooms & Guests", "Your Details", "Review & Pay"];

export default function StepHeader({
  step,
  onGoBack,
}: {
  step: BookingStep;
  /** Called with an earlier step when the visitor clicks its number. */
  onGoBack: (step: BookingStep) => void;
}) {
  return (
    <ol className="flex items-center justify-center gap-0 sm:gap-6" aria-label="Booking steps">
      {STEPS.map((label, i) => {
        const n = (i + 1) as BookingStep;
        const active = n === step;
        const done = n < step;
        const content = (
          <>
            <span
              className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold label ${
                active
                  ? "bg-gold text-navy"
                  : done
                  ? "bg-navy text-cream group-hover:bg-sky-top"
                  : "bg-cream border border-gold/40 text-navy/50"
              }`}
            >
              {n}
            </span>
            <span
              className={`label text-[11px] sm:text-xs hidden sm:inline ${
                active ? "text-navy" : done ? "text-navy group-hover:underline underline-offset-4" : "text-navy/50"
              }`}
            >
              {label}
            </span>
          </>
        );
        const layout = "flex min-h-11 min-w-11 items-center justify-center gap-2 sm:gap-3";
        return (
          <li key={label} className="flex items-center gap-0 sm:gap-3">
            {done ? (
              <button
                type="button"
                onClick={() => onGoBack(n)}
                aria-label={`Go back to step ${n}: ${label}`}
                className={`group cursor-pointer ${layout}`}
              >
                {content}
              </button>
            ) : (
              <span className={layout} aria-current={active ? "step" : undefined}>
                {content}
              </span>
            )}
            {n < 3 && <span aria-hidden className="w-6 sm:w-10 h-px bg-gold/40" />}
          </li>
        );
      })}
    </ol>
  );
}

import { EVENT } from "@/lib/config";
import { HIGHLIGHT_ICONS } from "./icons";

// Food has its own section, which leaves the flyer's six-part grid.
const ITEMS = EVENT.highlights.filter((h) => h.icon !== "plate");

export default function Highlights() {
  return (
    <section
      id="experience"
      aria-label="What's included in the weekend"
      className="mx-auto max-w-5xl scroll-mt-20 px-4 py-14 sm:px-6 sm:py-20"
    >
      <ul className="grid grid-cols-2 gap-px border-y border-gold bg-gold/70 sm:grid-cols-3">
        {ITEMS.map((h) => {
          const Icon = HIGHLIGHT_ICONS[h.icon];
          return (
            <li
              key={h.title}
              className="flex flex-col items-center justify-center gap-3 bg-cream px-3 py-7 text-center sm:py-9"
            >
              {Icon && <Icon />}
              <span className="label max-w-[13rem] text-balance text-[0.7rem] leading-relaxed text-gold-dark sm:text-sm">
                {h.title}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

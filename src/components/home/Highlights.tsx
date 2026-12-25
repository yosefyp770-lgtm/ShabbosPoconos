import { EVENT } from "@/lib/config";
import { HIGHLIGHT_ICONS } from "./icons";

export default function Highlights() {
  return (
    <section id="experience" className="mx-auto max-w-6xl px-4 sm:px-6 py-16">
      <div className="text-center mb-10">
        <p className="font-accent text-gold-dark text-lg">The Experience</p>
        <h2 className="font-display text-3xl sm:text-4xl text-navy mt-1">
          What Awaits You
        </h2>
        <div className="gold-rule w-24 mx-auto mt-4" />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 border-t border-l border-gold/30">
        {EVENT.highlights.map((h) => {
          const Icon = HIGHLIGHT_ICONS[h.icon];
          return (
            <div
              key={h.title}
              className="border-b border-r border-gold/30 p-6 sm:p-8 flex flex-col items-center text-center gap-3"
            >
              {Icon && <Icon />}
              <p className="label text-xs sm:text-sm text-navy">{h.title}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

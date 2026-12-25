const DOWNLOADS = [
  {
    href: "/api/admin/downloads/rooming-list",
    title: "Rooming List",
    desc: "For the hotel: room numbers, types, and guest counts.",
  },
  {
    href: "/api/admin/downloads/meal-count",
    title: "Meal Count",
    desc: "For the caterer: adult/child/under-2 counts with allergy and dietary notes.",
  },
  {
    href: "/api/admin/downloads/guest-list",
    title: "Full Guest List",
    desc: "One row per person, with room and age details.",
  },
];

export default function AdminDownloadsPage() {
  return (
    <div>
      <h1 className="font-display text-2xl text-navy mb-6">Ready-Made Downloads</h1>
      <div className="grid sm:grid-cols-3 gap-4">
        {DOWNLOADS.map((d) => (
          <a
            key={d.href}
            href={d.href}
            className="border border-gold/30 rounded-sm bg-white/50 p-5 hover:bg-white/80 transition-colors block"
          >
            <h2 className="font-display text-lg text-navy mb-1">{d.title}</h2>
            <p className="text-sm text-navy/60">{d.desc}</p>
            <p className="label text-xs text-gold-dark mt-3">Download .xlsx</p>
          </a>
        ))}
      </div>
    </div>
  );
}

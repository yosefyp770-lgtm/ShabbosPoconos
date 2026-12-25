export default function CulinaryFeature() {
  return (
    <section className="mx-auto max-w-6xl px-5 pb-2 pt-20 sm:px-6 sm:pb-6 sm:pt-28">
      <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <p className="font-accent text-2xl text-gold-dark">Gourmet</p>
          <h2 className="font-title mt-1 text-5xl text-navy sm:text-8xl">
            Culinary Experience
          </h2>
        </div>
        <p className="max-w-md text-lg leading-relaxed text-navy/85 lg:col-span-5 lg:pb-2">
          Gourmet meals for the whole Shabbos, and a tea room open 24 hours a
          day. Food is priced per person, so you book exactly what your family
          needs.
        </p>
      </div>
    </section>
  );
}

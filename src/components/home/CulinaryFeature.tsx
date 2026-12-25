import PlaceholderImage from "./PlaceholderImage";

export default function CulinaryFeature() {
  return (
    <section className="mx-auto max-w-6xl px-4 sm:px-6 py-16 grid md:grid-cols-2 gap-10 items-center">
      <div className="relative rounded-sm overflow-hidden shadow-lg aspect-[4/3]">
        <PlaceholderImage
          label="Photo needed: gourmet food / catering spread"
          className="absolute inset-0"
        />
      </div>
      <div>
        <p className="font-accent text-xl text-gold-dark">Gourmet</p>
        <h2 className="font-display text-3xl sm:text-4xl text-navy mt-1">
          Culinary Experience
        </h2>
        <div className="gold-rule w-16 mt-4 mb-5" />
        <p className="leading-relaxed text-navy/80">
          Every meal of the weekend is a gourmet affair, prepared for the
          whole Shabbos and served in our elegant ballrooms. Food is priced
          separately from the room, per person, so you can set the table
          exactly as your family needs it.
        </p>
      </div>
    </section>
  );
}

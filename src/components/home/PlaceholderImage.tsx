export default function PlaceholderImage({
  label,
  className = "",
}: {
  label: string;
  className?: string;
}) {
  return (
    <div
      className={`flex items-center justify-center bg-gradient-to-br from-sky-top via-sky-mid to-sky-bottom text-cream/80 ${className}`}
      role="img"
      aria-label={`Placeholder image: ${label}`}
    >
      <span className="label text-xs text-center px-4">{label}</span>
    </div>
  );
}

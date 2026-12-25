type IconProps = { className?: string };

const base = "w-8 h-8 stroke-gold fill-none";

export function PlateIcon({ className = base }: IconProps) {
  return (
    <svg viewBox="0 0 48 48" className={className} strokeWidth="1.2">
      <circle cx="24" cy="24" r="18" />
      <circle cx="24" cy="24" r="11" />
    </svg>
  );
}

export function BookIcon({ className = base }: IconProps) {
  return (
    <svg viewBox="0 0 48 48" className={className} strokeWidth="1.2">
      <path d="M24 12c-4-3-10-4-15-3v26c5-1 11 0 15 3 4-3 10-4 15-3V9c-5-1-11 0-15 3Z" />
      <path d="M24 12v26" />
    </svg>
  );
}

export function MusicIcon({ className = base }: IconProps) {
  return (
    <svg viewBox="0 0 48 48" className={className} strokeWidth="1.2">
      <path d="M18 34V10l18-4v24" />
      <circle cx="14" cy="34" r="4" />
      <circle cx="32" cy="30" r="4" />
    </svg>
  );
}

export function ChandelierIcon({ className = base }: IconProps) {
  return (
    <svg viewBox="0 0 48 48" className={className} strokeWidth="1.2">
      <path d="M24 6v6" />
      <path d="M12 12h24" />
      <path d="M14 12c0 6 4 9 10 9s10-3 10-9" />
      <path d="M24 21v6" />
      <path d="M16 27h16" />
      <path d="M16 27l-3 12M24 27v12M32 27l3 12" />
    </svg>
  );
}

export function PoolIcon({ className = base }: IconProps) {
  return (
    <svg viewBox="0 0 48 48" className={className} strokeWidth="1.2">
      <path d="M6 20h36l-4 16H10L6 20Z" />
      <path d="M6 30c3 2 5 2 8 0s5-2 8 0 5 2 8 0 5-2 8 0" />
    </svg>
  );
}

export function TeacupIcon({ className = base }: IconProps) {
  return (
    <svg viewBox="0 0 48 48" className={className} strokeWidth="1.2">
      <path d="M10 20h22v8a11 11 0 0 1-22 0v-8Z" />
      <path d="M32 22h3a5 5 0 0 1 0 10h-3" />
      <path d="M14 20c0-4 2-6 2-9" />
      <path d="M20 20c0-4 2-6 2-9" />
    </svg>
  );
}

export function BlocksIcon({ className = base }: IconProps) {
  return (
    <svg viewBox="0 0 48 48" className={className} strokeWidth="1.2">
      <rect x="8" y="10" width="14" height="14" />
      <rect x="26" y="24" width="14" height="14" />
      <rect x="8" y="24" width="14" height="14" />
    </svg>
  );
}

export const HIGHLIGHT_ICONS: Record<string, (p: IconProps) => React.ReactElement> = {
  plate: PlateIcon,
  book: BookIcon,
  music: MusicIcon,
  chandelier: ChandelierIcon,
  pool: PoolIcon,
  teacup: TeacupIcon,
  blocks: BlocksIcon,
};

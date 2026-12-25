type IconProps = { className?: string };

const base = "h-14 w-14 sm:h-16 sm:w-16 stroke-gold-dark fill-none";

function Svg({ className = base, children }: IconProps & { children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      strokeWidth="1.3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {children}
    </svg>
  );
}

export function BookIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M32 25c-5-5-12-6-19-5v27c7-1 14 0 19 5 5-5 12-6 19-5V20c-7-1-14 0-19 5Z" />
      <path d="M32 25v27M10 24v27c8-1 15 0 22 4 7-4 14-5 22-4V24" />
      <path d="M18 27c4 0 7 1 10 3M18 33c4 0 7 1 10 3M18 39c4 0 7 1 10 3M46 27c-4 0-7 1-10 3M46 33c-4 0-7 1-10 3M46 39c-4 0-7 1-10 3" />
      <path d="M32 9v8M21 11l3 6M43 11l-3 6" />
    </Svg>
  );
}

export function MusicIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M4 24c12-7 20 5 32-1s16-6 24-3M4 31c12-7 20 5 32-1s16-6 24-3M4 38c12-7 20 5 32-1s16-6 24-3M4 45c12-7 20 5 32-1s16-6 24-3" strokeWidth=".8" />
      <path d="M24 46V16l20-5v29M24 22l20-5" />
      <ellipse cx="19.5" cy="47" rx="5" ry="3.8" transform="rotate(-18 19.5 47)" className="fill-gold-dark" />
      <ellipse cx="39.5" cy="41" rx="5" ry="3.8" transform="rotate(-18 39.5 41)" className="fill-gold-dark" />
    </Svg>
  );
}

export function ChandelierIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M32 4v14M29 18h6l-1.5 5h-3zM32 23v24" />
      <path d="M32 44c-13 0-22-4-23-13M32 44c13 0 22-4 23-13M32 41c-8 0-12-4-12.500-11M32 41c8 0 12-4 12.500-11" />
      <path d="M6 31h6M52 31h6M16.500 30h6M41.500 30h6M9 31v-6M55 31v-6M19.500 30v-6M44.500 30v-6" />
      <path d="M9 25c-1.500-2 0-3.500 0-5 0 1.500 1.500 3 0 5ZM55 25c-1.500-2 0-3.500 0-5 0 1.500 1.500 3 0 5ZM19.500 24c-1.500-2 0-3.500 0-5 0 1.500 1.500 3 0 5ZM44.500 24c-1.500-2 0-3.500 0-5 0 1.500 1.500 3 0 5Z" />
      <path d="M32 18C24 20 15 26 11 38M32 18c8 2 17 8 21 20" strokeDasharray=".5 3" />
      <path d="M32 47l-2.500 5 2.500 5 2.500-5zM21 43v4M43 43v4M14 39v4M50 39v4" />
    </Svg>
  );
}

export function PoolIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M25 40V15c0-7 9-7 9-1M41 40V15c0-7 9-7 9-1M25 21h16M25 28h16M25 35h16" />
      <path d="M8 44c4-4 8-4 12 0s8 4 12 0 8-4 12 0 8 4 12 0M8 51c4-4 8-4 12 0s8 4 12 0 8-4 12 0 8 4 12 0M8 58c4-4 8-4 12 0s8 4 12 0 8-4 12 0 8 4 12 0" />
    </Svg>
  );
}

export function TeacupIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M14 27h32v7c0 9-6 15-16 15s-16-6-16-15z" />
      <path d="M46 30h3c8 0 7 12-5 12" />
      <path d="M8 53h44c-2 4-6 5-10 5H18c-4 0-8-1-10-5Z" />
      <path d="M23 21c-4-5 4-8 0-14M31 21c-4-5 4-8 0-14M39 21c-4-5 4-8 0-14" />
      <path d="M18 33h24" strokeDasharray=".5 3" />
    </Svg>
  );
}

export function BlocksIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <rect x="5" y="37" width="19" height="19" />
      <rect x="24" y="37" width="19" height="19" />
      <rect x="14.500" y="18" width="19" height="19" />
      <path d="M11 51l3.500-9 3.500 9M12.200 48h4.600M20 32.500v-10h4.500c4 0 4 4.700 0 4.700H20h5c4.500 0 4.500 5.300 0 5.300zM38 43.500c-6-3-9 7-1.500 8 1 0 2 0 2.500-1" />
      <circle cx="51" cy="47" r="9" />
      <path d="M42.500 44c6 2 12 1 17-1M49 38.300c-2 6-1 12 2 17.700" />
    </Svg>
  );
}

export const HIGHLIGHT_ICONS: Record<string, (p: IconProps) => React.ReactElement> = {
  book: BookIcon,
  music: MusicIcon,
  chandelier: ChandelierIcon,
  pool: PoolIcon,
  teacup: TeacupIcon,
  blocks: BlocksIcon,
};

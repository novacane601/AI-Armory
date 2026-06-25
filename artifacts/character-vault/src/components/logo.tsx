type LogoProps = {
  className?: string;
  title?: string;
};

/**
 * AI Armory brand mark — a four-quadrant shield.
 * Self-contained SVG so it scales cleanly anywhere (nav, headers, icons).
 */
export function ShieldLogo({ className, title }: LogoProps) {
  const shield =
    "M24 4 L41 9.5 V25 C41 35.5 33.5 41.8 24 45 C14.5 41.8 7 35.5 7 25 V9.5 Z";
  return (
    <svg
      viewBox="0 0 48 48"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={title ?? "AI Armory"}
    >
      <defs>
        <clipPath id="ai-armory-shield">
          <path d={shield} />
        </clipPath>
      </defs>
      <g clipPath="url(#ai-armory-shield)">
        <rect x="6" y="3" width="18" height="22" fill="#FFB347" />
        <rect x="24" y="3" width="18" height="22" fill="#FF8C00" />
        <rect x="6" y="25" width="18" height="22" fill="#FF8C00" />
        <rect x="24" y="25" width="18" height="22" fill="#E66A00" />
      </g>
      <path
        d={shield}
        fill="none"
        stroke="#0F0F0F"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <line x1="24" y1="4" x2="24" y2="45" stroke="#0F0F0F" strokeWidth="2.25" />
      <line x1="7" y1="25" x2="41" y2="25" stroke="#0F0F0F" strokeWidth="2.25" />
    </svg>
  );
}

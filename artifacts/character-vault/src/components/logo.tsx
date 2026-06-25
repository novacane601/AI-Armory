type LogoProps = {
  className?: string;
  title?: string;
};

/**
 * AI Armory brand mark — the four-quadrant shield.
 * Served from /public so it can be reused at any size (nav, headers, etc.).
 */
export function ShieldLogo({ className, title }: LogoProps) {
  return (
    <img
      src={`${import.meta.env.BASE_URL}logo.png`}
      alt={title ?? "AI Armory"}
      draggable={false}
      className={`object-contain ${className ?? ""}`}
    />
  );
}

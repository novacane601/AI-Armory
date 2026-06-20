import { useState } from "react";
import { ImageOff } from "lucide-react";
import { cn } from "@/lib/utils";

interface CharacterImageProps {
  src?: string | null;
  alt: string;
  fallback?: string;
  className?: string;
  imgClassName?: string;
  iconSize?: "sm" | "md" | "lg";
}

/**
 * Resilient image component with:
 * - Shimmer skeleton while loading
 * - Graceful error fallback (initial letter or icon)
 * - Native lazy-loading + async decoding
 */
export function CharacterImage({
  src,
  alt,
  fallback,
  className,
  imgClassName,
  iconSize = "md",
}: CharacterImageProps) {
  const [loaded, setLoaded] = useState(false);
  const [errored, setErrored] = useState(false);

  const showImage = !!src && !errored;
  const initial = (fallback ?? alt ?? "?")[0]?.toUpperCase() ?? "?";

  const iconSizes = { sm: "text-lg", md: "text-2xl", lg: "text-4xl" };
  const offIconSizes = { sm: "h-4 w-4", md: "h-6 w-6", lg: "h-10 w-10" };

  return (
    <div
      className={cn(
        "relative overflow-hidden bg-secondary flex items-center justify-center",
        className,
      )}
    >
      {showImage && !loaded && (
        <div className="absolute inset-0 animate-pulse bg-secondary" />
      )}

      {showImage && (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => {
            setErrored(true);
            setLoaded(false);
          }}
          className={cn(
            "w-full h-full object-cover transition-opacity duration-300",
            loaded ? "opacity-100" : "opacity-0",
            imgClassName,
          )}
        />
      )}

      {!showImage && (
        <span
          className={cn(
            "font-bold text-muted-foreground/40 select-none",
            errored ? "hidden" : "",
            iconSizes[iconSize],
          )}
        >
          {errored ? (
            <ImageOff className={cn("text-muted-foreground/30", offIconSizes[iconSize])} />
          ) : (
            initial
          )}
        </span>
      )}

      {!showImage && errored && (
        <ImageOff className={cn("text-muted-foreground/30", offIconSizes[iconSize])} />
      )}
    </div>
  );
}

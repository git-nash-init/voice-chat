"use client";

import { useRef, useState } from "react";

/**
 * Implements the placeholder pattern from IMAGE_GENERATION_MANIFEST.md: an
 * attractive, labelled, aspect-ratio-correct box that swaps to the real image
 * the moment it loads, and never shows a broken-image icon if the file is
 * missing (the common case until Antigravity-generated assets land).
 */
export function AssetPlaceholder({
  src,
  alt,
  label,
  ratio,
  priority = false,
  className = "",
}: {
  src: string;
  alt: string;
  /** e.g. "CH-PT-ira · 1200x1500" -- shown only while the real asset is missing. */
  label: string;
  /** CSS aspect-ratio value, e.g. "4/5", "16/9". */
  ratio: string;
  priority?: boolean;
  className?: string;
}) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  return (
    <figure
      className={`relative overflow-hidden jaali-bg ${className}`}
      style={{ aspectRatio: ratio }}
    >
      {!failed && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
            loaded ? "opacity-100" : "opacity-0"
          }`}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
        />
      )}
      {!loaded && (
        <figcaption className="absolute inset-x-0 bottom-0 px-3 py-2 text-xs font-medium text-gold-soft">
          {label}
        </figcaption>
      )}
    </figure>
  );
}

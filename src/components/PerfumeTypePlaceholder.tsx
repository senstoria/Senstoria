import React from 'react';

interface PerfumeTypePlaceholderProps {
  brand: string;
  name: string;
  className?: string;
}

/**
 * Type-at-scale placeholder for perfumes without a real photo (Batch 1).
 * The text IS the content — no drawing, no grey box, no icon (Hallmark
 * 80/81). Replaces the hash-picked Bottle silhouette on card and hero
 * surfaces; the Bottle itself remains a pure silhouette elsewhere.
 */
export const PerfumeTypePlaceholder: React.FC<PerfumeTypePlaceholderProps> = ({
  brand,
  name,
  className = '',
}) => (
  <div
    className={`flex h-full w-full flex-col items-center justify-center gap-1 rounded-photo bg-photo px-3 text-center ${className}`}
    aria-hidden="true"
  >
    <span className="break-words font-sans text-[13px] font-extrabold uppercase leading-tight tracking-wide text-ink line-clamp-2">
      {brand}
    </span>
    <span className="break-words font-sans text-[15px] font-semibold leading-snug text-ink line-clamp-2">
      {name}
    </span>
  </div>
);

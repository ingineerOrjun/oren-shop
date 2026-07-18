"use client";

import Image from "next/image";
import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * ProductGallery — PDP media viewer.
 *
 * Purpose: browse a product's images with a main viewer and a thumbnail rail
 * (vertical on desktop, horizontal on mobile). Reserves aspect ratio to avoid
 * layout shift; the first image should be priority-loaded (it's usually the LCP).
 *
 * Props: images ({ url, alt }[]) · priority. A11y: thumbnails are a `tablist`
 *   controlling the main image; arrow keys move selection (roving tabindex).
 */
export interface GalleryImage {
  url: string;
  alt: string;
}

export interface ProductGalleryProps {
  images: GalleryImage[];
  priority?: boolean;
  className?: string;
}

export function ProductGallery({ images, priority, className }: ProductGalleryProps) {
  const [active, setActive] = React.useState(0);
  const thumbRefs = React.useRef<Array<HTMLButtonElement | null>>([]);

  if (images.length === 0) return null;
  const current = images[Math.min(active, images.length - 1)];

  const move = (dir: 1 | -1) => {
    const next = (active + dir + images.length) % images.length;
    setActive(next);
    thumbRefs.current[next]?.focus();
  };

  return (
    <div className={cn("flex flex-col-reverse gap-3 md:flex-row", className)}>
      {images.length > 1 && (
        <div
          role="tablist"
          aria-label="Product images"
          aria-orientation="vertical"
          className="flex gap-2 md:flex-col"
        >
          {images.map((img, i) => {
            const selected = i === active;
            return (
              <button
                key={img.url}
                ref={(el) => {
                  thumbRefs.current[i] = el;
                }}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-label={`Image ${i + 1} of ${images.length}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => setActive(i)}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown" || e.key === "ArrowRight") {
                    e.preventDefault();
                    move(1);
                  } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
                    e.preventDefault();
                    move(-1);
                  }
                }}
                className={cn(
                  "relative size-16 shrink-0 overflow-hidden rounded-lg border bg-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  selected ? "border-primary ring-1 ring-primary" : "border-input hover:border-foreground/30",
                )}
              >
                <Image src={img.url} alt="" fill sizes="64px" className="object-cover" />
              </button>
            );
          })}
        </div>
      )}

      <div className="relative aspect-square flex-1 overflow-hidden rounded-xl bg-muted">
        <Image
          src={current.url}
          alt={current.alt}
          fill
          priority={priority}
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-cover"
        />
      </div>
    </div>
  );
}

"use client";

import React, { useState } from "react";
import { Download, Heart, ImageOff, Loader2 } from "lucide-react";
import type { Wallpaper } from "@/types/wallpaper";

interface WallpaperCardProps {
  wallpaper: Wallpaper;
  priority: boolean;
  isFavorite: boolean;
  onSelect: (wallpaper: Wallpaper) => void;
  onToggleFavorite: (url: string) => void;
  onDownload: (wallpaper: Wallpaper) => Promise<void>;
}

export default function WallpaperCard({
  wallpaper,
  priority,
  isFavorite,
  onSelect,
  onToggleFavorite,
  onDownload,
}: WallpaperCardProps) {
  const [loaded, setLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const handleDownloadClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (downloading) return;
    setDownloading(true);
    try {
      await onDownload(wallpaper);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <article className="group relative aspect-[9/16] overflow-hidden rounded-2xl border border-border bg-surface">
      {!loaded && !hasError && (
        <div className="skeleton-shimmer absolute inset-0" aria-hidden="true" />
      )}

      {hasError ? (
        <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-4 text-center text-xs text-muted">
          <ImageOff className="h-6 w-6 opacity-60" aria-hidden="true" />
          <span>{wallpaper.title} unavailable</span>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => onSelect(wallpaper)}
          aria-label={`Preview ${wallpaper.title}`}
          className="block h-full w-full cursor-pointer text-left focus-visible:outline-none"
        >
          {/* Using standard img with lazy loading & unoptimized static export compatibility */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={wallpaper.url}
            alt={`${wallpaper.title} vertical mobile wallpaper`}
            loading={priority ? "eager" : "lazy"}
            decoding="async"
            onLoad={() => setLoaded(true)}
            onError={() => {
              setHasError(true);
              setLoaded(true);
            }}
            className={`h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03] ${
              loaded ? "opacity-100" : "opacity-0"
            }`}
          />
        </button>
      )}

      {/* Top-right Favorite button — always 44x44px touch target */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onToggleFavorite(wallpaper.url);
        }}
        aria-label={isFavorite ? `Remove ${wallpaper.title} from favorites` : `Save ${wallpaper.title} to favorites`}
        aria-pressed={isFavorite}
        className={`absolute right-2 top-2 z-10 flex h-11 w-11 items-center justify-center rounded-full backdrop-blur-md transition-all duration-150 ${
          isFavorite
            ? "bg-rose-500 text-white shadow-md"
            : "bg-black/45 text-white/90 hover:bg-black/65"
        }`}
      >
        <Heart
          className={`h-4 w-4 transition-transform duration-150 ${
            isFavorite ? "fill-current scale-105" : ""
          }`}
          aria-hidden="true"
        />
      </button>

      {/* Bottom hover / mobile-accessible action bar */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-3 pt-10 opacity-100 transition-opacity duration-200 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-white">{wallpaper.title}</p>
          <p className="text-xs text-white/75">{wallpaper.sizeLabel}</p>
        </div>

        <button
          type="button"
          onClick={handleDownloadClick}
          disabled={downloading || hasError}
          aria-label={`Download ${wallpaper.title}`}
          className="pointer-events-auto flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/95 text-zinc-950 shadow-sm transition-transform duration-150 hover:bg-white active:scale-95 disabled:opacity-50"
        >
          {downloading ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Download className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>
    </article>
  );
}

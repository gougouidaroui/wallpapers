"use client";

import React, { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpDown, Heart, SearchX, Sparkles } from "lucide-react";
import {
  ALL_WALLPAPERS,
  downloadWallpaper,
  sortWallpapers,
} from "@/lib/wallpapers";
import type { FilterTab, SortOption, Wallpaper } from "@/types/wallpaper";
import { useFavorites } from "@/hooks/useFavorites";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import WallpaperCard from "@/components/WallpaperCard";
import WallpaperLightbox from "@/components/WallpaperLightbox";

interface WallpaperGalleryProps {
  searchQuery: string;
  onResetSearch: () => void;
}

export default function WallpaperGallery({
  searchQuery,
  onResetSearch,
}: WallpaperGalleryProps) {
  const [filter, setFilter] = useState<FilterTab>("all");
  const [sortBy, setSortBy] = useState<SortOption>("number-asc");
  const [selectedKey, setSelectedKey] = useState<string | null>(null);

  const { user, isConfigured } = useAuth();
  const { showToast } = useToast();
  const { favoritesCount, loading: favLoading, isFavorite, toggleFavorite } = useFavorites();

  const displayedWallpapers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = ALL_WALLPAPERS.filter((item) => {
      if (filter === "favorites" && !isFavorite(item.url)) {
        return false;
      }
      if (!query) return true;
      return (
        item.title.toLowerCase().includes(query) ||
        item.name.toLowerCase().includes(query) ||
        item.filename.toLowerCase().includes(query) ||
        String(item.number).includes(query)
      );
    });

    return sortWallpapers(filtered, sortBy);
  }, [filter, sortBy, searchQuery, isFavorite]);

  const selectedIndex = useMemo(() => {
    if (!selectedKey) return -1;
    return displayedWallpapers.findIndex((item) => item.key === selectedKey);
  }, [displayedWallpapers, selectedKey]);

  const selectedWallpaper = selectedIndex >= 0 ? displayedWallpapers[selectedIndex] : null;

  const handleDownload = useCallback(
    async (wallpaper: Wallpaper) => {
      const outcome = await downloadWallpaper(wallpaper);
      if (outcome === "downloaded") {
        showToast(`Downloaded ${wallpaper.filename}`, "success");
      } else {
        showToast("Opened wallpaper in a new tab", "default");
      }
    },
    [showToast]
  );

  const handleCopyLink = useCallback(
    async (url: string) => {
      try {
        await navigator.clipboard.writeText(url);
        showToast("Wallpaper link copied", "success");
      } catch {
        showToast("Could not copy link", "error");
      }
    },
    [showToast]
  );

  return (
    <section aria-label="Wallpaper gallery" className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
      {/* Compact Gallery Intro */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Vertical Wallpapers
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
            Curated 9:16 frames for mobile lock screens. Click any frame to preview it on a live phone bezel or download in full quality.
          </p>
        </div>

        {isConfigured && !user && (
          <div className="flex items-center gap-2 rounded-xl border border-border bg-surface px-3.5 py-2.5 text-xs text-muted">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-foreground" aria-hidden="true" />
            <span>
              Favorites save locally.{" "}
              <Link href="/login" className="font-semibold text-foreground underline underline-offset-4">
                Sign in
              </Link>{" "}
              to sync across devices.
            </span>
          </div>
        )}
      </div>

      {/* Filter Tabs + Sort Toolbar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Filter wallpapers"
          className="inline-flex rounded-xl border border-border bg-surface p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={filter === "all"}
            onClick={() => setFilter("all")}
            className={`inline-flex h-9 items-center gap-2 rounded-lg px-4 text-sm font-medium transition-colors ${
              filter === "all"
                ? "bg-accent text-accent-foreground"
                : "text-muted hover:text-foreground"
            }`}
          >
            <span>All</span>
            <span
              className={`rounded-md px-1.5 py-0.5 text-xs tabular-nums ${
                filter === "all"
                  ? "bg-accent-foreground/15 text-accent-foreground"
                  : "bg-elevated text-muted"
              }`}
            >
              {ALL_WALLPAPERS.length}
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={filter === "favorites"}
            onClick={() => setFilter("favorites")}
            className={`inline-flex h-9 items-center gap-2 rounded-lg px-4 text-sm font-medium transition-colors ${
              filter === "favorites"
                ? "bg-accent text-accent-foreground"
                : "text-muted hover:text-foreground"
            }`}
          >
            <span>Favorites</span>
            <span
              className={`rounded-md px-1.5 py-0.5 text-xs tabular-nums ${
                filter === "favorites"
                  ? "bg-accent-foreground/15 text-accent-foreground"
                  : "bg-elevated text-muted"
              }`}
            >
              {favLoading ? "–" : favoritesCount}
            </span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="sort-wallpapers" className="sr-only">
            Sort wallpapers
          </label>
          <div className="relative flex items-center">
            <ArrowUpDown
              className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-muted"
              aria-hidden="true"
            />
            <select
              id="sort-wallpapers"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="h-11 cursor-pointer appearance-none rounded-xl border border-border bg-surface pl-9 pr-8 text-sm font-medium text-foreground transition-colors hover:bg-elevated focus:border-foreground focus:outline-none"
            >
              <option value="number-asc">Frame 01 – 40</option>
              <option value="number-desc">Frame 40 – 01</option>
              <option value="size-desc">Largest file</option>
              <option value="size-asc">Smallest file</option>
            </select>
          </div>
        </div>
      </div>

      {/* Grid or Empty State */}
      {displayedWallpapers.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-surface/50 px-6 py-16 text-center">
          {filter === "favorites" && !searchQuery.trim() ? (
            <>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-elevated text-rose-500">
                <Heart className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="mt-4 font-display text-lg font-semibold text-foreground">
                No favorites yet
              </h2>
              <p className="mt-1 max-w-sm text-sm text-muted">
                Tap the heart icon on any wallpaper to save it here for quick access.
              </p>
              <button
                type="button"
                onClick={() => setFilter("all")}
                className="mt-5 inline-flex h-11 items-center justify-center rounded-xl bg-accent px-5 text-sm font-semibold text-accent-foreground transition-opacity hover:opacity-90"
              >
                Browse all wallpapers
              </button>
            </>
          ) : (
            <>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-elevated text-muted">
                <SearchX className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="mt-4 font-display text-lg font-semibold text-foreground">
                No matching wallpapers
              </h2>
              <p className="mt-1 max-w-sm text-sm text-muted">
                Nothing matched &ldquo;{searchQuery.trim()}&rdquo;. Try a frame number like 09 or 24.
              </p>
              <button
                type="button"
                onClick={onResetSearch}
                className="mt-5 inline-flex h-11 items-center justify-center rounded-xl border border-border bg-surface px-5 text-sm font-medium text-foreground transition-colors hover:bg-elevated"
              >
                Clear search
              </button>
            </>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5 lg:gap-5">
          {displayedWallpapers.map((wallpaper, index) => (
            <WallpaperCard
              key={wallpaper.key}
              wallpaper={wallpaper}
              priority={index < 5}
              isFavorite={isFavorite(wallpaper.url)}
              onSelect={(item) => setSelectedKey(item.key)}
              onToggleFavorite={toggleFavorite}
              onDownload={handleDownload}
            />
          ))}
        </div>
      )}

      <WallpaperLightbox
        wallpaper={selectedWallpaper}
        hasPrevious={selectedIndex > 0}
        hasNext={selectedIndex >= 0 && selectedIndex < displayedWallpapers.length - 1}
        isFavorite={selectedWallpaper ? isFavorite(selectedWallpaper.url) : false}
        onClose={() => setSelectedKey(null)}
        onPrevious={() => {
          if (selectedIndex > 0) {
            setSelectedKey(displayedWallpapers[selectedIndex - 1].key);
          }
        }}
        onNext={() => {
          if (selectedIndex >= 0 && selectedIndex < displayedWallpapers.length - 1) {
            setSelectedKey(displayedWallpapers[selectedIndex + 1].key);
          }
        }}
        onToggleFavorite={toggleFavorite}
        onDownload={handleDownload}
        onCopyLink={handleCopyLink}
      />
    </section>
  );
}

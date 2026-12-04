"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Copy,
  Check,
  Download,
  Heart,
  Loader2,
  Smartphone,
  X,
} from "lucide-react";
import type { Wallpaper } from "@/types/wallpaper";

interface WallpaperLightboxProps {
  wallpaper: Wallpaper | null;
  hasPrevious: boolean;
  hasNext: boolean;
  isFavorite: boolean;
  onClose: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onToggleFavorite: (url: string) => void;
  onDownload: (wallpaper: Wallpaper) => Promise<void>;
  onCopyLink: (url: string) => Promise<void>;
}

function getLiveClock(): { time: string; date: string } {
  const now = new Date();
  const time = now.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  const date = now.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
  return { time, date };
}

export default function WallpaperLightbox({
  wallpaper,
  hasPrevious,
  hasNext,
  isFavorite,
  onClose,
  onPrevious,
  onNext,
  onToggleFavorite,
  onDownload,
  onCopyLink,
}: WallpaperLightboxProps) {
  const [phonePreview, setPhonePreview] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [clock, setClock] = useState(getLiveClock);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!wallpaper) return;
    setCopied(false);
    closeButtonRef.current?.focus();

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const clockInterval = window.setInterval(() => {
      setClock(getLiveClock());
    }, 15000);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.clearInterval(clockInterval);
    };
  }, [wallpaper]);

  const handleDownload = useCallback(async () => {
    if (!wallpaper || downloading) return;
    setDownloading(true);
    try {
      await onDownload(wallpaper);
    } finally {
      setDownloading(false);
    }
  }, [wallpaper, downloading, onDownload]);

  const handleCopy = useCallback(async () => {
    if (!wallpaper) return;
    await onCopyLink(wallpaper.url);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }, [wallpaper, onCopyLink]);

  useEffect(() => {
    if (!wallpaper) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      switch (e.key) {
        case "Escape":
          e.preventDefault();
          onClose();
          break;
        case "ArrowLeft":
          if (hasPrevious) {
            e.preventDefault();
            onPrevious();
          }
          break;
        case "ArrowRight":
          if (hasNext) {
            e.preventDefault();
            onNext();
          }
          break;
        case "f":
        case "F":
          e.preventDefault();
          onToggleFavorite(wallpaper.url);
          break;
        case "d":
        case "D":
          e.preventDefault();
          void handleDownload();
          break;
        case "p":
        case "P":
          e.preventDefault();
          setPhonePreview((prev) => !prev);
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    wallpaper,
    hasPrevious,
    hasNext,
    onClose,
    onPrevious,
    onNext,
    onToggleFavorite,
    handleDownload,
  ]);

  if (!wallpaper) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="lightbox-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 backdrop-blur-md sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92dvh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#111114] text-zinc-100 shadow-2xl md:flex-row"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top-right close button */}
        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          aria-label="Close preview"
          className="absolute right-3 top-3 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-md transition-colors hover:bg-white/20"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        {/* Left / Main Visual Stage */}
        <div className="relative flex min-h-[50dvh] flex-1 items-center justify-center bg-black/50 p-6 sm:p-8">
          {hasPrevious && (
            <button
              type="button"
              onClick={onPrevious}
              aria-label="Previous wallpaper"
              className="absolute left-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-md transition-colors hover:bg-white/20"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
          )}

          {hasNext && (
            <button
              type="button"
              onClick={onNext}
              aria-label="Next wallpaper"
              className="absolute right-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-md transition-colors hover:bg-white/20"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          )}

          <div
            className={`relative aspect-[9/16] max-h-[70dvh] w-auto overflow-hidden transition-all duration-300 ${
              phonePreview
                ? "rounded-[2.4rem] border-[7px] border-zinc-800 shadow-[0_20px_60px_rgba(0,0,0,0.85)] ring-1 ring-white/15"
                : "rounded-2xl shadow-2xl"
            }`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={wallpaper.url}
              alt={`${wallpaper.title} vertical mobile wallpaper`}
              className="h-full w-full object-cover"
            />

            {phonePreview && (
              <div className="pointer-events-none absolute inset-0 flex flex-col justify-between bg-gradient-to-b from-black/35 via-transparent to-black/45 p-5 text-white">
                {/* Dynamic Island / Status Bar */}
                <div className="flex flex-col items-center">
                  <div className="mb-5 h-5 w-24 rounded-full bg-black/90 ring-1 ring-white/10" />
                  <p className="text-xs font-medium tracking-wide text-white/90 drop-shadow">
                    {clock.date}
                  </p>
                  <p className="font-display text-5xl font-bold tracking-tight text-white drop-shadow-md">
                    {clock.time}
                  </p>
                </div>

                {/* Bottom Lock-Screen Affordances */}
                <div className="flex flex-col items-center gap-3">
                  <div className="flex w-full items-center justify-between px-2">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-black/45 text-[10px] font-medium backdrop-blur-md">
                      Flash
                    </span>
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-black/45 text-[10px] font-medium backdrop-blur-md">
                      Cam
                    </span>
                  </div>
                  <div className="h-1 w-28 rounded-full bg-white/80" />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right / Metadata & Actions Panel */}
        <aside className="flex w-full shrink-0 flex-col justify-between border-t border-white/10 bg-[#141418] p-6 md:w-80 md:border-l md:border-t-0">
          <div>
            <h2 id="lightbox-title" className="font-display text-2xl font-bold tracking-tight text-white">
              {wallpaper.title}
            </h2>
            <p className="mt-1 text-sm text-zinc-400">{wallpaper.filename}</p>

            <dl className="mt-6 space-y-3 border-t border-white/10 pt-5 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-zinc-400">Aspect ratio</dt>
                <dd className="font-medium text-zinc-100">9:16 Portrait</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-zinc-400">File size</dt>
                <dd className="font-medium text-zinc-100">{wallpaper.sizeLabel}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-zinc-400">Added</dt>
                <dd className="font-medium text-zinc-100">{wallpaper.uploadedDateLabel}</dd>
              </div>
            </dl>

            <div className="mt-6">
              <button
                type="button"
                onClick={() => setPhonePreview((prev) => !prev)}
                aria-pressed={phonePreview}
                className={`flex h-11 w-full items-center justify-center gap-2 rounded-xl border text-sm font-medium transition-colors ${
                  phonePreview
                    ? "border-white bg-white/15 text-white"
                    : "border-white/15 bg-white/5 text-zinc-200 hover:bg-white/10"
                }`}
              >
                <Smartphone className="h-4 w-4" aria-hidden="true" />
                <span>{phonePreview ? "Exit Lock-Screen Preview" : "Lock-Screen Preview"}</span>
              </button>
            </div>
          </div>

          <div className="mt-6 space-y-2.5 border-t border-white/10 pt-5">
            <button
              type="button"
              onClick={handleDownload}
              disabled={downloading}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-white px-4 text-sm font-semibold text-zinc-950 transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {downloading ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Download className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{downloading ? "Downloading..." : "Download Wallpaper"}</span>
            </button>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => onToggleFavorite(wallpaper.url)}
                aria-pressed={isFavorite}
                className={`flex h-11 items-center justify-center gap-2 rounded-xl border text-sm font-medium transition-colors ${
                  isFavorite
                    ? "border-rose-500/60 bg-rose-500/15 text-rose-300"
                    : "border-white/15 bg-white/5 text-zinc-200 hover:bg-white/10"
                }`}
              >
                <Heart
                  className={`h-4 w-4 ${isFavorite ? "fill-rose-500 text-rose-500" : ""}`}
                  aria-hidden="true"
                />
                <span>{isFavorite ? "Saved" : "Favorite"}</span>
              </button>

              <button
                type="button"
                onClick={handleCopy}
                className="flex h-11 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 text-sm font-medium text-zinc-200 transition-colors hover:bg-white/10"
              >
                {copied ? (
                  <Check className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                ) : (
                  <Copy className="h-4 w-4" aria-hidden="true" />
                )}
                <span>{copied ? "Copied" : "Copy link"}</span>
              </button>
            </div>

            <p className="pt-1 text-center text-xs text-zinc-500">
              Keys: ←/→ navigate · P preview · F favorite · D download
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

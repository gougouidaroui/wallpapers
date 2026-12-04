import rawUrls from "@/app/urls.json";
import type { RawWallpaperEntry, SortOption, Wallpaper } from "@/types/wallpaper";

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "—";
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(1)} MB`;
}

function parseWallpaperNumber(name: string, fallbackIndex: number): number {
  const match = name.match(/(\d+)/);
  if (match) {
    const parsed = Number.parseInt(match[1], 10);
    if (Number.isFinite(parsed)) return parsed;
  }
  return fallbackIndex + 1;
}

function formatUploadDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function getFileExtension(name: string): string {
  const dotIndex = name.lastIndexOf(".");
  if (dotIndex !== -1 && dotIndex < name.length - 1) {
    return name.slice(dotIndex).toLowerCase();
  }
  return ".jpg";
}

export const ALL_WALLPAPERS: Wallpaper[] = (rawUrls as RawWallpaperEntry[])
  .map((entry, index) => {
    const number = parseWallpaperNumber(entry.name, index);
    const padded = String(number).padStart(2, "0");
    const sizeBytes = Number.parseInt(entry.size, 10) || 0;
    const ext = getFileExtension(entry.name);

    return {
      key: entry.key,
      name: entry.name,
      number,
      title: `Frame ${padded}`,
      filename: `wallpaper-${padded}${ext}`,
      url: entry.url,
      sizeBytes,
      sizeLabel: formatBytes(sizeBytes),
      uploadedAt: entry.uploadedAt,
      uploadedDateLabel: formatUploadDate(entry.uploadedAt),
    };
  })
  .sort((a, b) => a.number - b.number);

export function sortWallpapers(items: Wallpaper[], sortBy: SortOption): Wallpaper[] {
  const copy = [...items];
  switch (sortBy) {
    case "number-asc":
      return copy.sort((a, b) => a.number - b.number);
    case "number-desc":
      return copy.sort((a, b) => b.number - a.number);
    case "size-desc":
      return copy.sort((a, b) => b.sizeBytes - a.sizeBytes || a.number - b.number);
    case "size-asc":
      return copy.sort((a, b) => a.sizeBytes - b.sizeBytes || a.number - b.number);
  }
}

export async function downloadWallpaper(wallpaper: Wallpaper): Promise<"downloaded" | "opened"> {
  try {
    const response = await fetch(wallpaper.url, { mode: "cors" });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const blob = await response.blob();
    const blobUrl = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = blobUrl;
    link.download = wallpaper.filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => window.URL.revokeObjectURL(blobUrl), 1000);
    return "downloaded";
  } catch {
    // Fallback if CORS or network prevents blob download
    window.open(wallpaper.url, "_blank", "noopener,noreferrer");
    return "opened";
  }
}

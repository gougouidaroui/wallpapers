export interface RawWallpaperEntry {
  name: string;
  key: string;
  customId: string | null;
  url: string;
  size: string;
  uploadedAt: string;
}

export interface Wallpaper {
  key: string;
  name: string;
  number: number;
  title: string;
  filename: string;
  url: string;
  sizeBytes: number;
  sizeLabel: string;
  uploadedAt: string;
  uploadedDateLabel: string;
}

export type SortOption = "number-asc" | "number-desc" | "size-desc" | "size-asc";
export type FilterTab = "all" | "favorites";

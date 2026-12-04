"use client";

import { useCallback, useEffect, useState } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";

const LOCAL_FAVORITES_KEY = "wallpapers-favorites";

function readLocalFavorites(): Set<string> {
  if (typeof window === "undefined") return new Set();
  try {
    const raw = window.localStorage.getItem(LOCAL_FAVORITES_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed.filter((item) => typeof item === "string")) : new Set();
  } catch {
    return new Set();
  }
}

function writeLocalFavorites(items: Set<string>): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LOCAL_FAVORITES_KEY, JSON.stringify(Array.from(items)));
  } catch {
    // Ignore storage quota issues
  }
}

export function useFavorites() {
  const { user, loading: authLoading } = useAuth();
  const { showToast } = useToast();
  const [favorites, setFavorites] = useState<Set<string>>(() => new Set());
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (authLoading) return;

    let cancelled = false;

    async function load() {
      const localSet = readLocalFavorites();

      if (!user || !db) {
        if (!cancelled) {
          setFavorites(localSet);
          setLoading(false);
        }
        return;
      }

      setLoading(true);
      try {
        const ref = doc(db, "userFavorites", user.uid);
        const snap = await getDoc(ref);
        const cloudUrls: string[] = snap.exists() && Array.isArray(snap.data()?.favorites)
          ? snap.data().favorites.filter((u: unknown): u is string => typeof u === "string")
          : [];

        const merged = new Set([...cloudUrls, ...localSet]);

        if (localSet.size > 0 && merged.size > cloudUrls.length) {
          await setDoc(
            ref,
            {
              userId: user.uid,
              favorites: Array.from(merged),
              lastUpdated: new Date().toISOString(),
            },
            { merge: true }
          );
        }

        if (!cancelled) {
          setFavorites(merged);
          writeLocalFavorites(merged);
        }
      } catch {
        if (!cancelled) {
          setFavorites(localSet);
          showToast("Couldn't sync cloud favorites. Using local saves.", "error");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [user, authLoading, showToast]);

  const toggleFavorite = useCallback(
    async (url: string) => {
      const previous = new Set(favorites);
      const next = new Set(favorites);
      const adding = !next.has(url);

      if (adding) {
        next.add(url);
      } else {
        next.delete(url);
      }

      // Optimistic update
      setFavorites(next);
      writeLocalFavorites(next);

      if (user && db) {
        try {
          const ref = doc(db, "userFavorites", user.uid);
          await setDoc(
            ref,
            {
              userId: user.uid,
              favorites: Array.from(next),
              lastUpdated: new Date().toISOString(),
            },
            { merge: true }
          );
        } catch {
          // Roll back on cloud failure
          setFavorites(previous);
          writeLocalFavorites(previous);
          showToast("Failed to update cloud favorites.", "error");
          return;
        }
      }

      showToast(adding ? "Saved to Favorites" : "Removed from Favorites", "default");
    },
    [favorites, user, showToast]
  );

  const isFavorite = useCallback((url: string) => favorites.has(url), [favorites]);

  return {
    favorites,
    favoritesCount: favorites.size,
    loading,
    isFavorite,
    toggleFavorite,
  };
}

"use client";

import React from "react";
import Link from "next/link";
import { LogOut, Moon, Search, Sun, User as UserIcon, X } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";

interface HeaderProps {
  searchQuery?: string;
  onSearchChange?: (value: string) => void;
  showSearch?: boolean;
}

export default function Header({
  searchQuery = "",
  onSearchChange,
  showSearch = false,
}: HeaderProps) {
  const { theme, toggleTheme } = useTheme();
  const { user, loading, isConfigured, logout } = useAuth();
  const { showToast } = useToast();

  const handleLogout = async () => {
    try {
      await logout();
      showToast("Signed out", "default");
    } catch {
      showToast("Could not sign out. Please try again.", "error");
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-canvas/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-lg py-1 pr-2 font-display text-xl font-bold tracking-tight text-foreground transition-opacity hover:opacity-80"
        >
          <span
            className="inline-block h-2.5 w-2.5 rounded-sm bg-foreground"
            aria-hidden="true"
          />
          <span>Wallpapers</span>
        </Link>

        {showSearch && onSearchChange && (
          <div className="order-3 w-full sm:order-none sm:ml-auto sm:w-64 md:w-72">
            <label htmlFor="gallery-search" className="sr-only">
              Search wallpapers by name or number
            </label>
            <div className="relative flex items-center">
              <Search
                className="pointer-events-none absolute left-3 h-4 w-4 text-muted"
                aria-hidden="true"
              />
              <input
                id="gallery-search"
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search frames (e.g. 09, 24)"
                className="h-10 w-full rounded-xl border border-border bg-surface pl-9 pr-9 text-sm text-foreground placeholder:text-muted transition-colors focus:border-foreground focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange("")}
                  aria-label="Clear search"
                  className="absolute right-1.5 flex h-7 w-7 items-center justify-center rounded-lg text-muted transition-colors hover:bg-elevated hover:text-foreground"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        )}

        <div className={`flex items-center gap-2 ${showSearch ? "ml-auto sm:ml-0" : "ml-auto"}`}>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-surface text-foreground transition-colors hover:bg-elevated"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          {!loading && isConfigured && (
            <>
              {user ? (
                <div className="flex items-center gap-2">
                  <div className="hidden items-center gap-2 rounded-xl border border-border bg-surface px-3 py-2 text-xs font-medium text-muted md:flex">
                    <UserIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="max-w-[160px] truncate">
                      {user.isAnonymous ? "Guest" : user.email || "Signed in"}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    aria-label="Sign out"
                    className="inline-flex h-11 items-center gap-2 rounded-xl border border-border bg-surface px-3.5 text-sm font-medium text-foreground transition-colors hover:bg-elevated"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    <span className="hidden sm:inline">Sign out</span>
                  </button>
                </div>
              ) : (
                <Link
                  href="/login"
                  className="inline-flex h-11 items-center justify-center rounded-xl bg-accent px-4 text-sm font-semibold text-accent-foreground transition-opacity hover:opacity-90"
                >
                  Sign in
                </Link>
              )}
            </>
          )}
        </div>
      </div>
    </header>
  );
}

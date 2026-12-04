import React from "react";
import { GitHubIcon, InstagramIcon } from "@/components/BrandIcons";

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-border">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-muted sm:flex-row sm:px-6 lg:px-8">
        <p>&copy; 2026 Gougoui Daroui. All rights reserved.</p>
        <div className="flex items-center gap-2">
          <a
            href="https://github.com/gougouidaroui"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Gougoui Daroui on GitHub"
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-surface text-muted transition-colors hover:bg-elevated hover:text-foreground"
          >
            <GitHubIcon className="h-4 w-4" />
          </a>
          <a
            href="https://www.instagram.com/gougouidaroui/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Gougoui Daroui on Instagram"
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-surface text-muted transition-colors hover:bg-elevated hover:text-foreground"
          >
            <InstagramIcon className="h-4 w-4" />
          </a>
        </div>
      </div>
    </footer>
  );
}

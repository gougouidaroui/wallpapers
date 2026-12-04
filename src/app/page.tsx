"use client";

import React, { useState } from "react";
import Header from "@/components/Header";
import WallpaperGallery from "@/components/WallpaperGallery";
import Footer from "@/components/Footer";

export default function Home() {
  const [searchQuery, setSearchQuery] = useState("");

  return (
    <div className="flex min-h-dvh flex-col bg-canvas text-foreground">
      <Header
        showSearch
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />
      <main id="main-content" className="flex-1">
        <WallpaperGallery
          searchQuery={searchQuery}
          onResetSearch={() => setSearchQuery("")}
        />
      </main>
      <Footer />
    </div>
  );
}

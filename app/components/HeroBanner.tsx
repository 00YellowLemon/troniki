"use client";

import React from "react";
import Link from "next/link";

interface HeroBannerProps {
  selectedCategory: "all" | "phones" | "laptops";
  setSelectedCategory: (category: "all" | "phones" | "laptops") => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
}

export default function HeroBanner({
  selectedCategory,
  setSelectedCategory,
  searchQuery,
  setSearchQuery,
}: HeroBannerProps) {
  // Helper to reset all search queries and categories to display all instruments
  const handleReset = (e: React.MouseEvent) => {
    e.preventDefault();
    setSelectedCategory("all");
    setSearchQuery("");
  };

  // Determine the banner title to display on the left
  let displayTitle = "All Instruments";
  if (searchQuery.trim() !== "") {
    displayTitle = `Search: "${searchQuery}"`;
  } else if (selectedCategory === "phones") {
    displayTitle = "Phones";
  } else if (selectedCategory === "laptops") {
    displayTitle = "Laptops";
  }

  return (
    <div className="w-full bg-white dark:bg-zinc-950 border-b border-border-custom transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-6 md:px-12 py-7 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        {/* Category Title Heading */}
        <h1 className="text-xl md:text-2xl font-semibold tracking-tight text-primary dark:text-white transition-colors">
          {displayTitle}
        </h1>

        {/* Dynamic Breadcrumbs Navigation */}
        <nav className="flex items-center text-xs md:text-[13px] font-sans font-normal text-secondary-text flex-wrap gap-y-1">
          <Link
            href="#"
            onClick={handleReset}
            className="text-primary hover:text-accent dark:text-zinc-200 dark:hover:text-accent font-medium transition-colors duration-150"
          >
            Home
          </Link>
          <span className="mx-2 text-zinc-400 dark:text-zinc-600 select-none">/</span>

          {/* If there's an active category selection or search query */}
          {selectedCategory !== "all" || searchQuery.trim() !== "" ? (
            <>
              <Link
                href="#"
                onClick={handleReset}
                className="text-primary hover:text-accent dark:text-zinc-200 dark:hover:text-accent font-medium transition-colors duration-150"
              >
                Shop
              </Link>
              <span className="mx-2 text-zinc-400 dark:text-zinc-600 select-none">/</span>
              <span className="text-secondary-text select-none">
                {searchQuery.trim() !== "" 
                  ? "Search Results" 
                  : selectedCategory === "phones" 
                    ? "Phones" 
                    : "Laptops"}
              </span>
            </>
          ) : (
            <span className="text-secondary-text select-none">Shop</span>
          )}
        </nav>
      </div>
    </div>
  );
}

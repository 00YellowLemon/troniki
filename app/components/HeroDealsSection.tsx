"use client";

import React, { useState, useRef, useCallback } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  Fire,
  Star,
  CaretRight,
  CaretLeft,
  ArrowRight,
  ShoppingBag,
} from "@phosphor-icons/react";
import { Product } from "../products";

interface HeroDealsSectionProps {
  products: Product[];
  loadingProducts: boolean;
  onProductClick: (product: Product) => void;
  onAddToCart: (product: Product) => void;
}

type Tab = "recent" | "deals";

// Stable original prices per product id (avoid re-render randomness)
const originalPriceMap: Record<string, number> = {};

function getStableOriginalPrice(product: Product): number {
  if (!originalPriceMap[product.id]) {
    // 25-40% above current price, rounded to nearest 500
    const markup = 1.25 + (product.id.charCodeAt(0) % 10) * 0.015;
    originalPriceMap[product.id] =
      Math.round((product.price * markup) / 500) * 500;
  }
  return originalPriceMap[product.id];
}

function getDiscountPercent(original: number, price: number): number {
  return Math.round(((original - price) / original) * 100);
}

// Products with low stock are considered "hot deals"
function isHotDeal(product: Product): boolean {
  return product.stock <= 8;
}

const isTransparentPNG = (url: string) =>
  url?.startsWith("/products/") && url?.endsWith(".png");

export default function HeroDealsSection({
  products,
  loadingProducts,
  onProductClick,
  onAddToCart,
}: HeroDealsSectionProps) {
  const [activeTab, setActiveTab] = useState<Tab>("recent");
  const trackRef = useRef<HTMLDivElement>(null);

  const recentProducts = [...products].slice(0, 6);
  const hotDealsProducts = products.filter(isHotDeal).slice(0, 6);

  const displayProducts =
    activeTab === "recent" ? recentProducts : hotDealsProducts;

  const scrollTrack = useCallback((dir: "left" | "right") => {
    if (!trackRef.current) return;
    const amount = 320;
    trackRef.current.scrollBy({
      left: dir === "left" ? -amount : amount,
      behavior: "smooth",
    });
  }, []);

  const tabs: { key: Tab; label: string; icon: React.ReactNode }[] = [
    {
      key: "recent",
      label: "Latest Arrivals",
      icon: <Star size={14} weight="fill" className="text-accent" />,
    },
    {
      key: "deals",
      label: "Hot Deals",
      icon: (
        <Fire
          size={14}
          weight="fill"
          className="text-rose-500 dark:text-rose-400"
        />
      ),
    },
  ];

  return (
    <section
      aria-label="Featured products"
      className="w-full bg-background border-b border-border-custom"
    >
      <div className="max-w-7xl mx-auto px-4 md:px-12 py-8 md:py-10">
        {/* Section Header */}
        <div className="flex items-center justify-between gap-4 mb-6">
          {/* Tab switcher */}
          <div className="flex items-center gap-1 p-1 bg-zinc-100 dark:bg-zinc-900 rounded-xl border border-border-custom">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                id={`hero-tab-${tab.key}`}
                className={`relative flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all duration-200 cursor-pointer select-none ${
                  activeTab === tab.key
                    ? "bg-white dark:bg-zinc-800 text-primary dark:text-white shadow-sm border border-border-custom"
                    : "text-secondary-text hover:text-primary dark:hover:text-white"
                }`}
              >
                {tab.icon}
                <span className="hidden sm:inline">{tab.label}</span>
                <span className="sm:hidden">
                  {tab.key === "recent" ? "New" : "Deals"}
                </span>
              </button>
            ))}
          </div>

          {/* Scroll controls (desktop) */}
          <div className="hidden md:flex items-center gap-2">
            <button
              onClick={() => scrollTrack("left")}
              aria-label="Scroll left"
              className="w-8 h-8 rounded-full border border-border-custom flex items-center justify-center text-secondary-text hover:text-primary hover:border-primary transition-all duration-200 bg-background cursor-pointer"
            >
              <CaretLeft size={14} weight="bold" />
            </button>
            <button
              onClick={() => scrollTrack("right")}
              aria-label="Scroll right"
              className="w-8 h-8 rounded-full border border-border-custom flex items-center justify-center text-secondary-text hover:text-primary hover:border-primary transition-all duration-200 bg-background cursor-pointer"
            >
              <CaretRight size={14} weight="bold" />
            </button>
          </div>
        </div>

        {/* Product Strip */}
        <div className="relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            >
              {loadingProducts ? (
                /* Skeleton */
                <div
                  className="flex gap-4 overflow-x-auto scroll-smooth no-scrollbar pb-2"
                  style={{ scrollSnapType: "x mandatory" }}
                >
                  {[1, 2, 3, 4, 5].map((i) => (
                    <div
                      key={i}
                      className="flex-shrink-0 w-52 md:w-60 h-72 rounded-2xl bg-zinc-200/60 dark:bg-zinc-900/60 animate-pulse border border-border-custom"
                      style={{ scrollSnapAlign: "start" }}
                    />
                  ))}
                </div>
              ) : displayProducts.length === 0 ? (
                <div className="flex items-center justify-center h-48 text-secondary-text text-sm">
                  No products in this category yet.
                </div>
              ) : (
                <div
                  ref={trackRef}
                  className="flex gap-4 overflow-x-auto scroll-smooth no-scrollbar pb-2"
                  style={{ scrollSnapType: "x mandatory" }}
                  role="list"
                >
                  {displayProducts.map((product, i) => {
                    const originalPrice =
                      activeTab === "deals"
                        ? getStableOriginalPrice(product)
                        : null;
                    const discount =
                      originalPrice !== null
                        ? getDiscountPercent(originalPrice, product.price)
                        : null;
                    const isTransparent = isTransparentPNG(product.image);

                    return (
                      <motion.div
                        key={product.id}
                        role="listitem"
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.45,
                          delay: i * 0.06,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        className="flex-shrink-0 w-52 md:w-60 group cursor-pointer"
                        style={{ scrollSnapAlign: "start" }}
                        onClick={() => onProductClick(product)}
                      >
                        <div className="bg-zinc-100/60 dark:bg-zinc-900/60 border border-border-custom rounded-2xl overflow-hidden transition-all duration-200 hover:border-primary/30 hover:shadow-md hover:-translate-y-0.5 h-full flex flex-col">
                          {/* Image */}
                          <div
                            className={`relative w-full h-40 flex items-center justify-center overflow-hidden ${
                              isTransparent
                                ? "bg-zinc-50 dark:bg-zinc-950"
                                : "bg-zinc-100 dark:bg-zinc-900"
                            }`}
                          >
                            <Image
                              src={product.image}
                              alt={product.name}
                              width={160}
                              height={160}
                              unoptimized
                              className={`w-full h-full transition-transform duration-300 group-hover:scale-105 ${
                                isTransparent
                                  ? "object-contain p-4"
                                  : "object-cover"
                              }`}
                            />

                            {/* Badges */}
                            <div className="absolute top-2 left-2 flex flex-col gap-1">
                              {activeTab === "deals" && discount !== null && (
                                <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-md bg-rose-500 text-white text-[10px] font-bold uppercase tracking-wide shadow-sm">
                                  <Fire size={9} weight="fill" />
                                  -{discount}%
                                </span>
                              )}
                              {activeTab === "recent" && i < 2 && (
                                <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-md bg-accent text-white text-[10px] font-bold uppercase tracking-wide shadow-sm">
                                  <Star size={9} weight="fill" />
                                  New
                                </span>
                              )}
                              {product.stock <= 4 && (
                                <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-zinc-800/80 text-white text-[10px] font-medium tracking-wide backdrop-blur-sm">
                                  {product.stock} left
                                </span>
                              )}
                            </div>

                            {/* Quick-add overlay on hover */}
                            <div className="absolute inset-0 flex items-end justify-center pb-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onAddToCart(product);
                                }}
                                className="flex items-center gap-1.5 px-3 py-1.5 bg-primary dark:bg-white text-white dark:text-zinc-950 text-[11px] font-bold uppercase tracking-wider rounded-lg shadow-lg transition-transform active:scale-95 cursor-pointer"
                                aria-label={`Add ${product.name} to cart`}
                              >
                                <ShoppingBag size={12} weight="fill" />
                                Add to Cart
                              </button>
                            </div>
                          </div>

                          {/* Info */}
                          <div className="flex flex-col gap-1 p-3 flex-1">
                            <span className="text-[10px] font-mono uppercase tracking-widest text-secondary-text">
                              {product.brand}
                            </span>
                            <p className="text-[13px] font-semibold text-primary dark:text-white leading-snug line-clamp-2 group-hover:text-accent transition-colors duration-150">
                              {product.name}
                            </p>
                            <div className="flex items-baseline gap-2 mt-auto pt-1.5">
                              <span className="text-sm font-bold text-primary dark:text-white">
                                KSh {product.price.toLocaleString()}
                              </span>
                              {originalPrice && (
                                <span className="text-[11px] text-secondary-text line-through">
                                  KSh {originalPrice.toLocaleString()}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}

                  {/* View All end card */}
                  <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.45,
                      delay: displayProducts.length * 0.06,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="flex-shrink-0 w-40 md:w-48"
                    style={{ scrollSnapAlign: "start" }}
                  >
                    <div className="h-full min-h-[264px] flex flex-col items-center justify-center gap-3 border border-dashed border-border-custom rounded-2xl p-4 text-center cursor-pointer hover:border-primary/40 hover:bg-zinc-50 dark:hover:bg-zinc-900/50 transition-all duration-200 group">
                      <div className="w-10 h-10 rounded-full border border-border-custom flex items-center justify-center text-secondary-text group-hover:text-primary group-hover:border-primary transition-all duration-200">
                        <ArrowRight size={16} weight="bold" />
                      </div>
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-primary dark:text-white">
                          View All
                        </p>
                        <p className="text-[10px] text-secondary-text mt-0.5">
                          {activeTab === "recent" ? "New Arrivals" : "All Deals"}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

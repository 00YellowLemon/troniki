"use client";

import React, { useState, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { 
  X, 
  ArrowRight, 
  MagnifyingGlass, 
  Check, 
  CircleNotch,
  Truck,
  ShieldCheck,
  CalendarCheck,
  CaretRight,
  CaretLeft,
  Info,
  Sun,
  Moon,
  ShoppingBag,
  Trash,
  Plus,
  Minus,
  Funnel,
  SlidersHorizontal,
  ArrowsDownUp,
  Heart
} from "@phosphor-icons/react";
import { Product } from "./products";
import { getProductsFromFirestore } from "./firestoreService";
import AiAssistant from "./components/AiAssistant";
import HeroBanner from "./components/HeroBanner";
import HeroDealsSection from "./components/HeroDealsSection";

const isTransparentPNG = (url: any) => {
  if (!url || typeof url !== "string") return false;
  return url.startsWith("/products/") && url.endsWith(".png");
};

interface CartItem {
  product: Product;
  quantity: number;
  color?: string;
}

export default function Home() {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [selectedColorIndex, setSelectedColorIndex] = useState(0);

  // Sync theme state on mount
  React.useEffect(() => {
    const isDark = document.documentElement.classList.contains("dark");
    setTheme(isDark ? "dark" : "light");
    
    let active = true;
    getProductsFromFirestore().then((res) => {
      if (active) {
        setProducts(res);
        setLoadingProducts(false);
      }
    }).catch((err) => {
      console.error("Failed to load products", err);
      if (active) setLoadingProducts(false);
    });

    return () => {
      active = false;
    };
  }, []);

  const toggleTheme = () => {
    if (theme === "light") {
      document.documentElement.classList.add("dark");
      localStorage.theme = "dark";
      setTheme("dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.theme = "light";
      setTheme("light");
    }
  };

  const [selectedCategory, setSelectedCategory] = useState<"all" | "phones" | "laptops">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProduct, setSelectedProductInternal] = useState<Product | null>(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  // Cart and Drawer states
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isDirectCheckout, setIsDirectCheckout] = useState(false);

  // Direct checkout simulator state (Buy Now)
  const [mpesaPhoneNumber, setMpesaPhoneNumber] = useState("");
  const [checkoutStep, setCheckoutStep] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  // Cart checkout simulator state
  const [cartMpesaPhoneNumber, setCartMpesaPhoneNumber] = useState("");
  const [cartCheckoutStep, setCartCheckoutStep] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [cartErrorMessage, setCartErrorMessage] = useState("");

  // Filter and Sidebar states
  const [minPrice, setMinPrice] = useState<number | null>(null);
  const [maxPrice, setMaxPrice] = useState<number | null>(null);
  const [selectedBrands, setSelectedBrands] = useState<Set<string>>(new Set());
  const [showInStockOnly, setShowInStockOnly] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<string>("featured");
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState<boolean>(false);

  const [isMounted, setIsMounted] = useState(false);

  // Wishlist states
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);

  // Load wishlist from local storage on mount
  React.useEffect(() => {
    const savedWishlist = localStorage.getItem("ifon_wishlist");
    if (savedWishlist) {
      try {
        setWishlist(JSON.parse(savedWishlist));
      } catch (e) {
        console.error("Failed to parse wishlist from localStorage", e);
      }
    }
  }, []);

  // Save wishlist to local storage when changed
  React.useEffect(() => {
    if (isMounted) {
      localStorage.setItem("ifon_wishlist", JSON.stringify(wishlist));
    }
  }, [wishlist, isMounted]);

  const toggleWishlist = (productId: string) => {
    setWishlist((prevWishlist) => {
      const isAlreadyInWishlist = prevWishlist.includes(productId);
      const product = products.find((p) => p.id === productId);
      const name = product ? product.name : "Product";
      
      if (isAlreadyInWishlist) {
        showToast(`Removed ${name} from wishlist.`);
        return prevWishlist.filter((id) => id !== productId);
      } else {
        showToast(`Added ${name} to wishlist.`);
        return [...prevWishlist, productId];
      }
    });
  };

  // Load cart from local storage on mount
  React.useEffect(() => {
    setIsMounted(true);
    const savedCart = localStorage.getItem("ifon_cart");
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch (e) {
        console.error("Failed to parse cart from localStorage", e);
      }
    }
  }, []);

  // Save cart to local storage when changed
  React.useEffect(() => {
    if (isMounted) {
      localStorage.setItem("ifon_cart", JSON.stringify(cart));
    }
  }, [cart, isMounted]);

  // Load initial filters from search parameters on mount
  React.useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const minP = params.get("min_price");
      const maxP = params.get("max_price");
      const brands = params.get("brand");
      const stock = params.get("stock");
      const sort = params.get("sort_by");
      const cat = params.get("category");
      const search = params.get("search");

      if (minP) setMinPrice(Number(minP));
      if (maxP) setMaxPrice(Number(maxP));
      if (brands) setSelectedBrands(new Set(brands.split(",")));
      if (stock === "true") setShowInStockOnly(true);
      if (sort) setSortBy(sort);
      if (cat && (cat === "all" || cat === "phones" || cat === "laptops")) {
        setSelectedCategory(cat as "all" | "phones" | "laptops");
      }
      if (search) setSearchQuery(search);
    }
  }, []);

  // Sync filter states back to URL search parameters
  React.useEffect(() => {
    if (!isMounted) return;
    const params = new URLSearchParams();
    if (selectedCategory !== "all") params.set("category", selectedCategory);
    if (searchQuery) params.set("search", searchQuery);
    if (minPrice !== null) params.set("min_price", minPrice.toString());
    if (maxPrice !== null) params.set("max_price", maxPrice.toString());
    if (selectedBrands.size > 0) params.set("brand", Array.from(selectedBrands).join(","));
    if (showInStockOnly) params.set("stock", "true");
    if (sortBy !== "featured") params.set("sort_by", sortBy);

    const queryString = params.toString();
    const newUrl = queryString ? `?${queryString}` : window.location.pathname;
    
    window.history.replaceState({ ...window.history.state, as: newUrl, url: newUrl }, "", newUrl);
  }, [selectedCategory, searchQuery, minPrice, maxPrice, selectedBrands, showInStockOnly, sortBy, isMounted]);

  // Toast automatic dismiss
  React.useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => {
        setToastMessage(null);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [toastMessage]);

  const showToast = (message: string) => {
    setToastMessage(message);
  };

  // Cart operations
  const addToCart = (product: Product, selectedColor?: string) => {
    setCart((prevCart) => {
      const existingItem = prevCart.find((item) => item.product.id === product.id && item.color === selectedColor);
      if (existingItem) {
        if (existingItem.quantity >= product.stock) {
          showToast(`Cannot add more. Only ${product.stock} units in Nairobi stock.`);
          return prevCart;
        }
        showToast(`Added another ${product.name}${selectedColor ? ` (${selectedColor})` : ""} to cart.`);
        return prevCart.map((item) =>
          item.product.id === product.id && item.color === selectedColor
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      showToast(`Added ${product.name}${selectedColor ? ` (${selectedColor})` : ""} to cart.`);
      return [...prevCart, { product, quantity: 1, color: selectedColor }];
    });
  };

  const updateQuantity = (productId: string, color: string | undefined, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId, color);
      return;
    }
    setCart((prevCart) =>
      prevCart.map((item) => {
        if (item.product.id === productId && item.color === color) {
          const finalQty = Math.min(quantity, item.product.stock);
          return { ...item, quantity: finalQty };
        }
        return item;
      })
    );
  };

  const removeFromCart = (productId: string, color: string | undefined) => {
    setCart((prevCart) => {
      const itemToRemove = prevCart.find((item) => item.product.id === productId && item.color === color);
      if (itemToRemove) {
        showToast(`Removed ${itemToRemove.product.name}${itemToRemove.color ? ` (${itemToRemove.color})` : ""} from cart.`);
      }
      return prevCart.filter((item) => !(item.product.id === productId && item.color === color));
    });
  };

  const cartTotalItems = useMemo(() => {
    return cart.reduce((total, item) => total + item.quantity, 0);
  }, [cart]);

  const cartSubtotal = useMemo(() => {
    return cart.reduce((total, item) => total + (item.product.price ?? 0) * item.quantity, 0);
  }, [cart]);

  // Helper to open/close details panel and reset child state without useEffect side effects
  const selectProduct = (product: Product | null) => {
    setSelectedProductInternal(product);
    setActiveImageIndex(0);
    setSelectedColorIndex(0);
    setCheckoutStep("idle");
    setMpesaPhoneNumber("");
    setErrorMessage("");
    setIsDirectCheckout(false);
  };

  // Filter products based on category, search query, brand, price, availability, and sorting
  const filteredProducts = useMemo(() => {
    let result = products.filter((product) => {
      const matchesCategory = selectedCategory === "all" || product.category === selectedCategory;
      const matchesSearch = 
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.description.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesMinPrice = minPrice === null || product.price >= minPrice;
      const matchesMaxPrice = maxPrice === null || product.price <= maxPrice;
      
      // Brand check (case-insensitive for robust matching)
      const matchesBrand = selectedBrands.size === 0 || 
        Array.from(selectedBrands).some(b => b.toLowerCase() === product.brand.toLowerCase());
      
      const matchesStock = !showInStockOnly || product.stock > 0;
      
      return matchesCategory && matchesSearch && matchesMinPrice && matchesMaxPrice && matchesBrand && matchesStock;
    });

    // Sorting
    if (sortBy === "price-asc") {
      result = [...result].sort((a, b) => (a.price ?? 0) - (b.price ?? 0));
    } else if (sortBy === "price-desc") {
      result = [...result].sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
    } else if (sortBy === "name-asc") {
      result = [...result].sort((a, b) => a.name.localeCompare(b.name));
    }

    return result;
  }, [selectedCategory, searchQuery, minPrice, maxPrice, selectedBrands, showInStockOnly, sortBy, products]);

  // Handle M-Pesa order simulation for single product (Buy Now)
  const handleMpesaSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mpesaPhoneNumber) {
      setErrorMessage("Please enter a phone number");
      return;
    }
    const cleanNum = mpesaPhoneNumber.trim();
    const phoneRegex = /^(?:254|\+254|0)?(7|1)\d{8}$/;
    if (!phoneRegex.test(cleanNum)) {
      setErrorMessage("Please enter a valid M-Pesa number (e.g. 0712345678 or 254712345678)");
      return;
    }

    setErrorMessage("");
    setCheckoutStep("loading");

    // Simulate STK Push delay
    setTimeout(() => {
      setCheckoutStep("success");
    }, 2500);
  };

  // Handle M-Pesa order simulation for the entire cart
  const handleCartMpesaSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cartMpesaPhoneNumber) {
      setCartErrorMessage("Please enter a phone number");
      return;
    }
    const cleanNum = cartMpesaPhoneNumber.trim();
    const phoneRegex = /^(?:254|\+254|0)?(7|1)\d{8}$/;
    if (!phoneRegex.test(cleanNum)) {
      setCartErrorMessage("Please enter a valid M-Pesa number (e.g. 0712345678 or 254712345678)");
      return;
    }

    setCartErrorMessage("");
    setCartCheckoutStep("loading");

    // Simulate STK Push delay
    setTimeout(() => {
      setCartCheckoutStep("success");
      setCart([]);
      if (typeof window !== "undefined") {
        localStorage.removeItem("ifon_cart");
      }
    }, 2500);
  };

  // Dynamic brand counts
  const brandCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    products.forEach((p) => {
      counts[p.brand] = (counts[p.brand] || 0) + 1;
    });
    return counts;
  }, [products]);

  // Dynamic category counts
  const categoryCounts = useMemo(() => {
    const counts = { all: products.length, phones: 0, laptops: 0 };
    products.forEach((p) => {
      if (p.category === "phones" || p.category === "laptops") {
        counts[p.category] = (counts[p.category] || 0) + 1;
      }
    });
    return counts;
  }, [products]);

  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (selectedCategory !== "all") count++;
    if (minPrice !== null) count++;
    if (maxPrice !== null) count++;
    if (selectedBrands.size > 0) count += selectedBrands.size;
    if (showInStockOnly) count++;
    return count;
  }, [selectedCategory, minPrice, maxPrice, selectedBrands, showInStockOnly]);

  const toggleBrand = (brandName: string) => {
    setSelectedBrands((prev) => {
      const next = new Set(prev);
      const isPresent = Array.from(next).some(b => b.toLowerCase() === brandName.toLowerCase());
      if (isPresent) {
        // Delete ignoring case
        Array.from(next).forEach(b => {
          if (b.toLowerCase() === brandName.toLowerCase()) {
            next.delete(b);
          }
        });
      } else {
        next.add(brandName);
      }
      return next;
    });
  };

  const handleClearAllFilters = () => {
    setSelectedCategory("all");
    setMinPrice(null);
    setMaxPrice(null);
    setSelectedBrands(new Set());
    setShowInStockOnly(false);
    setSortBy("featured");
    setSearchQuery("");
  };

  const maxProductPrice = useMemo(() => {
    if (products.length === 0) return 300000;
    return Math.max(...products.map((p) => p.price ?? 0), 300000);
  }, [products]);

  const renderFilters = () => {
    return (
      <div className="flex flex-col gap-6 w-full">
        {/* Active Filters Clear Block */}
        {activeFiltersCount > 0 && (
          <div className="flex flex-col gap-3 p-4 bg-zinc-100 dark:bg-zinc-900/50 rounded-lg border border-border-custom">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono uppercase tracking-wider text-secondary-text">Active Filters</span>
              <button 
                onClick={handleClearAllFilters}
                className="text-[10px] font-mono uppercase tracking-widest text-accent hover:underline cursor-pointer"
              >
                Clear All
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {selectedCategory !== "all" && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary/5 text-primary border border-primary/10 text-[10px] font-medium uppercase tracking-wider dark:bg-white/5 dark:text-white dark:border-white/10">
                  {selectedCategory}
                  <button onClick={() => setSelectedCategory("all")} className="hover:text-accent cursor-pointer"><X size={10} /></button>
                </span>
              )}
              {minPrice !== null && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary/5 text-primary border border-primary/10 text-[10px] font-medium uppercase tracking-wider dark:bg-white/5 dark:text-white dark:border-white/10">
                  Min KSh {minPrice.toLocaleString()}
                  <button onClick={() => setMinPrice(null)} className="hover:text-accent cursor-pointer"><X size={10} /></button>
                </span>
              )}
              {maxPrice !== null && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary/5 text-primary border border-primary/10 text-[10px] font-medium uppercase tracking-wider dark:bg-white/5 dark:text-white dark:border-white/10">
                  Max KSh {maxPrice.toLocaleString()}
                  <button onClick={() => setMaxPrice(null)} className="hover:text-accent cursor-pointer"><X size={10} /></button>
                </span>
              )}
              {Array.from(selectedBrands).map((brand) => (
                <span key={brand} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary/5 text-primary border border-primary/10 text-[10px] font-medium uppercase tracking-wider dark:bg-white/5 dark:text-white dark:border-white/10">
                  {brand}
                  <button onClick={() => toggleBrand(brand)} className="hover:text-accent cursor-pointer"><X size={10} /></button>
                </span>
              ))}
              {showInStockOnly && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary/5 text-primary border border-primary/10 text-[10px] font-medium uppercase tracking-wider dark:bg-white/5 dark:text-white dark:border-white/10">
                  In Stock
                  <button onClick={() => setShowInStockOnly(false)} className="hover:text-accent cursor-pointer"><X size={10} /></button>
                </span>
              )}
            </div>
          </div>
        )}

        {/* 1. Category Filter Widget */}
        <div className="bg-zinc-200/40 dark:bg-zinc-900/40 p-2.5 rounded-[1.5rem] border border-zinc-200/50 dark:border-zinc-800/50">
          <div className="bg-white dark:bg-zinc-900 rounded-[calc(1.5rem-0.625rem)] border border-zinc-200/30 dark:border-zinc-800/30 p-5 flex flex-col gap-4">
            <h3 className="text-xs font-mono uppercase tracking-[0.2em] text-secondary-text border-b border-border-custom pb-2">
              Categories
            </h3>
            <div className="flex flex-col gap-2">
              {(["all", "phones", "laptops"] as const).map((cat) => {
                const count = categoryCounts[cat];
                const displayName = cat === "all" ? "All Instruments" : cat.charAt(0).toUpperCase() + cat.slice(1);
                const isActive = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`flex items-center justify-between text-left py-1 text-xs font-semibold transition-all duration-200 cursor-pointer ${
                      isActive 
                        ? "text-primary dark:text-white pl-1 border-l-2 border-accent" 
                        : "text-secondary-text hover:text-primary dark:hover:text-white hover:pl-1"
                    }`}
                  >
                    <span>{displayName}</span>
                    <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${
                      isActive
                        ? "bg-primary/5 border-primary/20 text-primary dark:bg-white/5 dark:border-white/20 dark:text-white"
                        : "bg-zinc-100 border-zinc-200/50 text-secondary-text dark:bg-zinc-800 dark:border-zinc-700/50"
                    }`}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 2. Price Filter Widget */}
        <div className="bg-zinc-200/40 dark:bg-zinc-900/40 p-2.5 rounded-[1.5rem] border border-zinc-200/50 dark:border-zinc-800/50">
          <div className="bg-white dark:bg-zinc-900 rounded-[calc(1.5rem-0.625rem)] border border-zinc-200/30 dark:border-zinc-800/30 p-5 flex flex-col gap-4">
            <h3 className="text-xs font-mono uppercase tracking-[0.2em] text-secondary-text border-b border-border-custom pb-2">
              Filter by Price
            </h3>
            
            {/* Slider track */}
            <div className="flex flex-col gap-2">
              <input
                type="range"
                min={0}
                max={maxProductPrice}
                step={5000}
                value={maxPrice ?? maxProductPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full h-1 bg-zinc-200 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-accent focus:outline-none"
              />
              <div className="flex justify-between text-[10px] text-secondary-text font-mono">
                <span>Min: KSh 0</span>
                <span>Max: KSh {maxProductPrice.toLocaleString()}</span>
              </div>
            </div>

            {/* Inputs Box */}
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-[9px] font-mono uppercase tracking-wider text-secondary-text">Min Price</label>
                <div className="relative">
                  <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[10px] text-secondary-text font-mono">KSh</span>
                  <input
                    type="number"
                    placeholder="Min"
                    value={minPrice ?? ""}
                    onChange={(e) => {
                      const val = e.target.value;
                      setMinPrice(val === "" ? null : Number(val));
                    }}
                    className="w-full text-xs bg-zinc-50 dark:bg-zinc-950 border border-border-custom focus:border-primary rounded-sm py-2 pl-9 pr-2 outline-none text-foreground"
                  />
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-[9px] font-mono uppercase tracking-wider text-secondary-text">Max Price</label>
                <div className="relative">
                  <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[10px] text-secondary-text font-mono">KSh</span>
                  <input
                    type="number"
                    placeholder="Max"
                    value={maxPrice ?? ""}
                    onChange={(e) => {
                      const val = e.target.value;
                      setMaxPrice(val === "" ? null : Number(val));
                    }}
                    className="w-full text-xs bg-zinc-50 dark:bg-zinc-950 border border-border-custom focus:border-primary rounded-sm py-2 pl-9 pr-2 outline-none text-foreground"
                  />
                </div>
              </div>
            </div>

            {/* Quick Ranges */}
            <div className="flex flex-wrap gap-1.5 pt-2 border-t border-border-custom/50">
              {[
                { label: "< 130K", min: null, max: 130000 },
                { label: "130K - 170K", min: 130000, max: 170000 },
                { label: "> 170K", min: 170000, max: null }
              ].map((range) => {
                const isActive = minPrice === range.min && maxPrice === range.max;
                return (
                  <button
                    key={range.label}
                    onClick={() => {
                      setMinPrice(range.min);
                      setMaxPrice(range.max);
                    }}
                    className={`text-[9px] font-semibold uppercase tracking-wider px-2 py-1 border transition-all rounded-sm cursor-pointer ${
                      isActive
                        ? "bg-primary border-primary text-white dark:bg-white dark:border-white dark:text-zinc-950"
                        : "border-border-custom bg-zinc-50 dark:bg-zinc-900/50 text-secondary-text hover:text-primary dark:hover:text-white"
                    }`}
                  >
                    {range.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 3. Brands Filter Widget */}
        <div className="bg-zinc-200/40 dark:bg-zinc-900/40 p-2.5 rounded-[1.5rem] border border-zinc-200/50 dark:border-zinc-800/50">
          <div className="bg-white dark:bg-zinc-900 rounded-[calc(1.5rem-0.625rem)] border border-zinc-200/30 dark:border-zinc-800/30 p-5 flex flex-col gap-4">
            <h3 className="text-xs font-mono uppercase tracking-[0.2em] text-secondary-text border-b border-border-custom pb-2">
              Filter by Brand
            </h3>
            <div className="flex flex-col gap-2.5">
              {["Apple", "Samsung", "Google", "HP", "Dell"].map((brand) => {
                const isChecked = Array.from(selectedBrands).some(b => b.toLowerCase() === brand.toLowerCase());
                const count = brandCounts[brand] || 0;
                return (
                  <button
                    key={brand}
                    onClick={() => toggleBrand(brand)}
                    className="flex items-center justify-between text-left py-0.5 text-xs text-secondary-text hover:text-primary dark:hover:text-white group cursor-pointer transition-all"
                  >
                    <div className="flex items-center gap-2">
                      <span className={`w-3.5 h-3.5 rounded-xs border flex items-center justify-center transition-all ${
                        isChecked 
                          ? "bg-primary border-primary text-white dark:bg-white dark:border-white dark:text-zinc-950" 
                          : "border-border-custom group-hover:border-primary dark:group-hover:border-white bg-zinc-50 dark:bg-zinc-900"
                      }`}>
                        {isChecked && <Check size={10} strokeWidth={4} />}
                      </span>
                      <span className={isChecked ? "font-bold text-primary dark:text-white" : ""}>{brand}</span>
                    </div>
                    <span className="text-[10px] font-mono opacity-60">({count})</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 4. Availability Widget */}
        <div className="bg-zinc-200/40 dark:bg-zinc-900/40 p-2.5 rounded-[1.5rem] border border-zinc-200/50 dark:border-zinc-800/50">
          <div className="bg-white dark:bg-zinc-900 rounded-[calc(1.5rem-0.625rem)] border border-zinc-200/30 dark:border-zinc-800/30 p-5 flex flex-col gap-4">
            <h3 className="text-xs font-mono uppercase tracking-[0.2em] text-secondary-text border-b border-border-custom pb-2">
              Availability
            </h3>
            <button
              onClick={() => setShowInStockOnly(!showInStockOnly)}
              className="flex items-center justify-between text-left py-0.5 text-xs text-secondary-text hover:text-primary dark:hover:text-white group cursor-pointer transition-all"
            >
              <div className="flex items-center gap-2">
                <span className={`w-3.5 h-3.5 rounded-xs border flex items-center justify-center transition-all ${
                  showInStockOnly 
                    ? "bg-primary border-primary text-white dark:bg-white dark:border-white dark:text-zinc-950" 
                    : "border-border-custom group-hover:border-primary dark:group-hover:border-white bg-zinc-50 dark:bg-zinc-900"
                }`}>
                  {showInStockOnly && <Check size={10} strokeWidth={4} />}
                </span>
                <span className={showInStockOnly ? "font-bold text-primary dark:text-white" : ""}>In Stock Only</span>
              </div>
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col relative font-sans selection:bg-primary selection:text-white">
      {/* 1. Header Navigation - Height cap: 72px max desktop */}
      <header className="sticky top-0 z-40 w-full h-18 bg-background/80 backdrop-blur-md border-b border-border-custom flex items-center justify-between px-6 md:px-12">
        <div className="flex items-center gap-8">
          <a href="#" className="text-xl font-bold tracking-tight text-primary">
            /ifon<span className="text-accent">.</span>
          </a>
          <nav className="hidden md:flex items-center gap-6">
            <button
              onClick={() => setSelectedCategory("all")}
              className={`text-xs uppercase tracking-widest transition-colors ${
                selectedCategory === "all" ? "text-primary font-semibold" : "text-secondary-text hover:text-primary"
              }`}
            >
              All Instruments
            </button>
            <button
              onClick={() => setSelectedCategory("phones")}
              className={`text-xs uppercase tracking-widest transition-colors ${
                selectedCategory === "phones" ? "text-primary font-semibold" : "text-secondary-text hover:text-primary"
              }`}
            >
              Phones
            </button>
            <button
              onClick={() => setSelectedCategory("laptops")}
              className={`text-xs uppercase tracking-widest transition-colors ${
                selectedCategory === "laptops" ? "text-primary font-semibold" : "text-secondary-text hover:text-primary"
              }`}
            >
              Laptops
            </button>
          </nav>
        </div>

        <div className="flex items-center gap-4 w-full max-w-xs md:max-w-sm ml-auto md:ml-0">
          <div className="relative w-full">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-secondary-text">
              <MagnifyingGlass size={16} />
            </span>
            <input
              type="text"
              placeholder="Search instruments..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-sm bg-zinc-100 dark:bg-zinc-900 border border-transparent focus:border-primary focus:bg-background rounded-md py-2 pl-9 pr-4 transition-all duration-200 outline-none text-foreground placeholder:text-secondary-text"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery("")}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-secondary-text hover:text-primary"
              >
                <X size={14} />
              </button>
            )}
          </div>
          
          {/* Shopping Cart Trigger */}
          <button
            onClick={() => setIsCartOpen(true)}
            className="relative flex-shrink-0 w-9 h-9 rounded-md border border-border-custom flex items-center justify-center text-secondary-text hover:text-primary hover:border-primary transition-all duration-200 bg-background dark:bg-zinc-900/50 cursor-pointer"
            aria-label="Open shopping cart"
          >
            <ShoppingBag size={18} />
            {cartTotalItems > 0 && (
              <motion.span
                key={cartTotalItems}
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 500, damping: 15 }}
                className="absolute -top-1.5 -right-1.5 bg-primary text-white dark:bg-white dark:text-zinc-950 font-mono text-[9px] font-bold h-4 w-4 rounded-full flex items-center justify-center border border-background dark:border-zinc-900"
              >
                {cartTotalItems}
              </motion.span>
            )}
          </button>

          {/* Wishlist Trigger */}
          <button
            onClick={() => setIsWishlistOpen(true)}
            className="relative flex-shrink-0 w-9 h-9 rounded-md border border-border-custom flex items-center justify-center text-secondary-text hover:text-primary hover:border-primary transition-all duration-200 bg-background dark:bg-zinc-900/50 cursor-pointer"
            aria-label="Open wishlist"
          >
            <Heart size={18} />
            {wishlist.length > 0 && (
              <motion.span
                key={wishlist.length}
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 500, damping: 15 }}
                className="absolute -top-1.5 -right-1.5 bg-primary text-white dark:bg-white dark:text-zinc-950 font-mono text-[9px] font-bold h-4 w-4 rounded-full flex items-center justify-center border border-background dark:border-zinc-900"
              >
                {wishlist.length}
              </motion.span>
            )}
          </button>

          <button
            onClick={toggleTheme}
            className="flex-shrink-0 w-9 h-9 rounded-md border border-border-custom flex items-center justify-center text-secondary-text hover:text-primary hover:border-primary transition-all duration-200 bg-background dark:bg-zinc-900/50 cursor-pointer"
            aria-label="Toggle color theme"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={theme}
                initial={{ y: -6, opacity: 0, rotate: -45 }}
                animate={{ y: 0, opacity: 1, rotate: 0 }}
                exit={{ y: 6, opacity: 0, rotate: 45 }}
                transition={{ duration: 0.15 }}
                className="flex items-center justify-center"
              >
                {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
              </motion.div>
            </AnimatePresence>
          </button>
        </div>
      </header>

      <HeroBanner
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
      />

      {/* Recent / Hot Deals Hero Section */}
      <HeroDealsSection
        products={products}
        loadingProducts={loadingProducts}
        onProductClick={selectProduct}
        onAddToCart={(product) => addToCart(product)}
      />

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-6 md:px-12 py-10 md:py-16 flex flex-col gap-16">

        {/* 3. Logo/Trust Wall - Authorized Brands */}
        <section className="py-2 border-b border-border-custom">
          <div className="flex flex-col gap-4">
            <span className="text-[9px] font-mono tracking-[0.3em] uppercase text-secondary-text text-center md:text-left">
              AUTHORIZED INSTRUMENT PROVIDER
            </span>
            <div className="flex flex-wrap items-center justify-center md:justify-between gap-8 md:gap-4 opacity-75 grayscale hover:grayscale-0 transition-all duration-300">
              <div className="h-6 w-24 relative flex items-center justify-center">
                <Image src="https://cdn.simpleicons.org/apple/707275" alt="Apple" width={96} height={24} unoptimized className="h-5 w-auto object-contain dark:invert" />
              </div>
              <div className="h-6 w-24 relative flex items-center justify-center">
                <Image src="https://cdn.simpleicons.org/samsung/707275" alt="Samsung" width={96} height={24} unoptimized className="h-5 w-auto object-contain dark:invert" />
              </div>
              <div className="h-6 w-24 relative flex items-center justify-center">
                <Image src="https://cdn.simpleicons.org/google/707275" alt="Google" width={96} height={24} unoptimized className="h-5 w-auto object-contain dark:invert" />
              </div>
              <div className="h-6 w-24 relative flex items-center justify-center">
                <Image src="https://cdn.simpleicons.org/hp/707275" alt="HP" width={96} height={24} unoptimized className="h-5 w-auto object-contain dark:invert" />
              </div>
              <div className="h-6 w-24 relative flex items-center justify-center">
                <Image src="https://cdn.simpleicons.org/dell/707275" alt="Dell" width={96} height={24} unoptimized className="h-5 w-auto object-contain dark:invert" />
              </div>
            </div>
          </div>
        </section>

        {/* 4. Product Catalog Grid - Bento Layout */}
        <section id="catalog" className="flex flex-col gap-8 scroll-mt-24">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border-custom pb-4">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-primary">Catalog</h2>
              <p className="text-sm text-secondary-text">Showing {filteredProducts.length} items</p>
            </div>
            
            <div className="flex items-center justify-between md:justify-end gap-3 w-full md:w-auto">
              {/* Mobile Filter Button */}
              <button
                onClick={() => setIsFilterDrawerOpen(true)}
                className="md:hidden flex items-center gap-2 px-4 py-2 border border-border-custom bg-zinc-100 dark:bg-zinc-900/50 hover:border-primary dark:hover:border-white rounded-sm text-xs font-semibold uppercase tracking-widest text-secondary-text hover:text-primary transition-all duration-200 cursor-pointer"
              >
                <Funnel size={14} />
                Filters
                {activeFiltersCount > 0 && (
                  <span className="bg-primary text-white dark:bg-white dark:text-zinc-950 text-[10px] w-4.5 h-4.5 rounded-full flex items-center justify-center font-bold">
                    {activeFiltersCount}
                  </span>
                )}
              </button>

              {/* Sorting */}
              <div className="flex items-center gap-2 ml-auto md:ml-0">
                <span className="text-[10px] font-mono uppercase tracking-wider text-secondary-text hidden sm:inline">Sort by:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-zinc-100 dark:bg-zinc-900/50 border border-border-custom rounded-sm text-xs font-semibold uppercase tracking-widest px-3 py-2 text-primary dark:text-zinc-200 outline-none focus:border-primary transition-all duration-200 cursor-pointer"
                >
                  <option value="featured">Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="name-asc">Name: A-Z</option>
                </select>
              </div>
            </div>
          </div>

          <div className="flex flex-col md:flex-row gap-8 items-start">
            {/* Desktop Sticky Sidebar */}
            <aside className="w-72 hidden md:flex flex-col gap-6 sticky top-24 self-start max-h-[calc(100vh-140px)] overflow-y-auto no-scrollbar pr-2 py-1 flex-shrink-0">
              {renderFilters()}
            </aside>

            {/* Catalog Grid / Loading / Empty state Column */}
            <div className="flex-1 w-full">
              {loadingProducts ? (
                <div className="grid grid-cols-1 md:grid-cols-6 gap-6">
                  {[1, 2, 3, 4, 5, 6].map((i) => {
                    const gridSpan = (i === 1 || i === 2) ? "md:col-span-3" : "md:col-span-2";
                    return (
                      <div 
                        key={i} 
                        className={`${gridSpan} bg-zinc-200/40 dark:bg-zinc-900/40 p-2.5 rounded-[2rem] border border-zinc-200/50 dark:border-zinc-800/50 flex flex-col justify-between h-[380px] animate-pulse`}
                      >
                        <div className="bg-white dark:bg-zinc-900 rounded-[calc(2rem-0.625rem)] overflow-hidden flex flex-col justify-between h-full border border-zinc-200/30 dark:border-zinc-800/30 p-6">
                          <div className="w-full h-40 bg-zinc-100 dark:bg-zinc-800 rounded-lg" />
                          <div className="flex flex-col gap-2 mt-4">
                            <div className="w-1/4 h-3 bg-zinc-100 dark:bg-zinc-800 rounded" />
                            <div className="w-3/4 h-5 bg-zinc-100 dark:bg-zinc-800 rounded" />
                            <div className="w-full h-3 bg-zinc-100 dark:bg-zinc-800 rounded mt-2" />
                          </div>
                          <div className="flex justify-between items-center mt-6 pt-4 border-t border-zinc-100 dark:border-zinc-900">
                            <div className="w-1/3 h-5 bg-zinc-100 dark:bg-zinc-800 rounded" />
                            <div className="w-1/4 h-5 bg-zinc-100 dark:bg-zinc-800 rounded" />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : filteredProducts.length === 0 ? (
                <div className="w-full py-20 border border-dashed border-border-custom flex flex-col items-center justify-center text-center p-6 rounded-sm bg-zinc-50/20 dark:bg-zinc-900/10">
                  <Info size={32} className="text-secondary-text mb-4" />
                  <h3 className="text-base font-semibold text-primary">No instruments found</h3>
                  <p className="text-sm text-secondary-text max-w-xs mt-1">
                    We couldn&apos;t find any items matching your query. Try resetting filters or search terms.
                  </p>
                  <button
                    onClick={handleClearAllFilters}
                    className="mt-6 text-xs uppercase tracking-widest text-primary underline hover:text-primary-hover font-semibold cursor-pointer"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                /* Bento Grid - 2 Wide Cards and 4 Regular cards for 6 items - Border Divided Grid */
                <div className="grid grid-cols-1 md:grid-cols-6 gap-[1px] bg-border-custom dark:bg-zinc-800/80 border border-border-custom dark:border-zinc-800 rounded-xl overflow-hidden shadow-xs">
                  {filteredProducts.map((product, index) => {
                    const isFeatured = filteredProducts.length >= 4 && (index === 0 || index === 1);
                    const gridSpan = isFeatured ? "md:col-span-3" : "md:col-span-2";

                    return (
                      <motion.div
                        key={product.id}
                        layoutId={`card-${product.id}`}
                        onClick={() => selectProduct(product)}
                        className={`${gridSpan} group cursor-pointer bg-white dark:bg-zinc-900 p-6 md:p-8 flex flex-col justify-between transition-all duration-350 hover:bg-zinc-50/50 dark:hover:bg-zinc-950/20`}
                        initial={{ opacity: 0, y: 16 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.4, delay: index * 0.05 }}
                      >
                        <div className="flex flex-col h-full justify-between">
                          {/* Image Wrapper */}
                          <div className={`relative w-full ${isFeatured ? "h-64" : "h-48"} bg-zinc-50/30 dark:bg-zinc-950/10 overflow-hidden flex items-center justify-center rounded-lg mb-6 border border-zinc-100/50 dark:border-zinc-805/30`}>
                            <Image
                              src={product.image || "/placeholder.png"}
                              alt={product.name}
                              fill
                              sizes="(max-width: 768px) 100vw, 33vw"
                              className={
                                isTransparentPNG(product.image)
                                  ? "object-contain p-8 transform group-hover:scale-[1.06] transition-transform duration-700 ease-[cubic-bezier(0.32,0.72,0,1)]"
                                  : "object-cover w-full h-full transform group-hover:scale-105 transition-transform duration-700 ease-[cubic-bezier(0.32,0.72,0,1)]"
                              }
                            />
                            
                            {/* Badges Overlay */}
                            <div className="absolute top-2 left-2 z-10 flex flex-col gap-1">
                              {product.stock === 0 ? (
                                <span className="text-[9px] font-mono font-bold uppercase tracking-wider bg-red-500 text-white px-2 py-0.5 rounded-sm shadow-xs">
                                  Sold Out
                                </span>
                              ) : product.stock <= 3 ? (
                                <span className="text-[9px] font-mono font-bold uppercase tracking-wider bg-amber-500 text-white px-2 py-0.5 rounded-sm shadow-xs">
                                  Low Stock ({product.stock})
                                </span>
                              ) : product.id === "iphone-15-pro" || product.id === "galaxy-s24-ultra" ? (
                                <span className="text-[9px] font-mono font-bold uppercase tracking-wider bg-primary text-white dark:bg-white dark:text-zinc-950 px-2 py-0.5 rounded-sm shadow-xs">
                                  New
                                </span>
                              ) : null}
                            </div>

                            {/* Wishlist Button Overlay */}
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleWishlist(product.id);
                              }}
                              className="absolute top-2 right-2 z-10 w-8 h-8 rounded-full bg-white/90 dark:bg-zinc-900/90 shadow-sm flex items-center justify-center text-secondary-text hover:text-red-500 hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer border border-zinc-150/40 dark:border-zinc-800/40"
                              aria-label={wishlist.includes(product.id) ? "Remove from wishlist" : "Add to wishlist"}
                            >
                              <Heart 
                                size={15} 
                                weight={wishlist.includes(product.id) ? "fill" : "regular"} 
                                className={wishlist.includes(product.id) ? "text-red-500" : "text-secondary-text"} 
                              />
                            </button>
                          </div>

                          {/* Content Section */}
                          <div className="flex flex-col flex-1 justify-between">
                            <div className="flex flex-col gap-2">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[10px] font-mono uppercase tracking-[0.15em] text-secondary-text block">
                                  {product.brand}
                                </span>
                                <span className="text-[9px] font-mono uppercase tracking-widest bg-zinc-100 dark:bg-zinc-900 text-secondary-text px-2 py-0.5 rounded-full border border-zinc-200/50 dark:border-zinc-800/50">
                                  {product.category}
                                </span>
                              </div>
                              <h3 className="text-lg font-bold text-primary dark:text-zinc-100 group-hover:text-primary-hover dark:group-hover:text-white transition-colors leading-tight">
                                {product.name}
                              </h3>
                              <p className="text-xs text-secondary-text line-clamp-2 leading-relaxed mt-1">
                                {product.description}
                              </p>
                            </div>

                             {/* Footer Actions Row */}
                            <div className="flex items-center justify-between gap-3 mt-auto pt-4 border-t border-zinc-100 dark:border-zinc-800/80 font-sans">
                              <div className="flex flex-col">
                                <span className="text-[9px] font-mono text-secondary-text uppercase tracking-widest leading-none mb-1">
                                  PRICE
                                </span>
                                <span className="text-base font-mono font-bold text-primary dark:text-zinc-200 whitespace-nowrap">
                                  KSh {(product.price ?? 0).toLocaleString()}
                                </span>
                              </div>
                              
                              <div className="flex items-center gap-3">
                                {/* Quick Add to Cart Button */}
                                {product.stock > 0 && (
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      const defaultColor = product.colors && product.colors.length > 0 ? product.colors[0].name : undefined;
                                      addToCart(product, defaultColor);
                                    }}
                                    className={`bg-primary hover:bg-primary-hover text-white dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-100 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] active:scale-90 cursor-pointer flex items-center justify-center shadow-xs hover:shadow-md shrink-0 select-none group/btn ${
                                      isFeatured ? 'px-4 py-2 gap-1.5' : 'w-9 h-9'
                                    }`}
                                    aria-label={isFeatured ? "Add item to cart" : "Add to cart"}
                                  >
                                    {isFeatured ? (
                                      <>
                                        <span>Add to Cart</span>
                                        <span className="w-4 h-4 rounded-full bg-white/10 dark:bg-black/10 flex items-center justify-center shrink-0">
                                          <Plus size={10} weight="bold" className="transition-transform duration-300 group-hover/btn:rotate-90" />
                                        </span>
                                      </>
                                    ) : (
                                      <Plus size={14} weight="bold" className="transition-transform duration-300 group-hover/btn:rotate-90" />
                                    )}
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 5. Minimalist Features Section - Studio details */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-8 py-10 border-t border-b border-border-custom bg-white dark:bg-zinc-900/30 p-6 md:p-10 rounded-sm">
          <div className="flex flex-col gap-3">
            <div className="w-10 h-10 bg-primary/5 text-primary rounded-full flex items-center justify-center">
              <Truck size={20} />
            </div>
            <h4 className="text-base font-bold text-primary">Free Nairobi Delivery</h4>
            <p className="text-xs text-secondary-text leading-relaxed">
              Immediate dispatch with courier delivery within Nairobi County borders. Secure payment via M-Pesa on verification.
            </p>
          </div>
          <div className="flex flex-col gap-3">
            <div className="w-10 h-10 bg-primary/5 text-primary rounded-full flex items-center justify-center">
              <ShieldCheck size={20} />
            </div>
            <h4 className="text-base font-bold text-primary">1-Year Studio Warranty</h4>
            <p className="text-xs text-secondary-text leading-relaxed">
              Every computing tool and phone is protected by our localized service backing. Diagnostics and replacement covered in Nairobi.
            </p>
          </div>
          <div className="flex flex-col gap-3">
            <div className="w-10 h-10 bg-primary/5 text-primary rounded-full flex items-center justify-center">
              <CalendarCheck size={20} />
            </div>
            <h4 className="text-base font-bold text-primary">Physical Inspections</h4>
            <p className="text-xs text-secondary-text leading-relaxed">
              Visit our secure pickup hub in Kilimani, Nairobi to test any instrument physically prior to finalizing payment.
            </p>
          </div>
        </section>
      </main>

      {/* 6. Footer - Currency & Nairobi details */}
      <footer className="w-full border-t border-border-custom py-12 px-6 md:px-12 bg-zinc-200/20 dark:bg-zinc-900/20 text-secondary-text">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
          <div className="flex flex-col gap-2">
            <span className="text-sm font-bold tracking-tight text-primary">/ifon.</span>
            <span className="text-xs">Minimalist tech supply studio. Authorized reseller.</span>
          </div>
          <div className="flex flex-col md:items-end gap-2 text-xs">
            <span>Nairobi Hub: Kilimani, Galana Road.</span>
            <span>All pricing listed in Kenyan Shillings (KSh). VAT Inclusive.</span>
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-8 pt-8 border-t border-border-custom/50 flex flex-col md:flex-row justify-between items-center gap-4 text-[10px]">
          <span>&copy; {new Date().getFullYear()} ifon Kenya. All rights reserved.</span>
          <div className="flex gap-4">
            <a href="#" className="hover:text-primary transition-colors">Terms of Supply</a>
            <a href="#" className="hover:text-primary transition-colors">Warranty Charter</a>
            <a href="#" className="hover:text-primary transition-colors">M-Pesa Policy</a>
            <Link href="/admin" className="hover:text-primary transition-colors">Admin Portal</Link>
          </div>
        </div>
      </footer>

      {/* 7. Product Detail Slide-over Panel (Drawer) */}
      <AnimatePresence>
        {selectedProduct && (
          <>
            {/* Dark Backdrop Blur overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              exit={{ opacity: 0 }}
              onClick={() => selectProduct(null)}
              className="fixed inset-0 z-50 bg-black backdrop-blur-xs"
            />

            {/* Slide-over Drawer */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 220 }}
              className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-xl bg-background border-l border-border-custom shadow-2xl flex flex-col overflow-hidden"
            >
              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b border-border-custom">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-secondary-text">
                    {selectedProduct.brand} Instrument
                  </span>
                  <h2 className="text-xl font-bold text-primary mt-1">
                    {selectedProduct.name}
                  </h2>
                </div>
                <button
                  onClick={() => selectProduct(null)}
                  className="w-8 h-8 rounded-full border border-border-custom flex items-center justify-center hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors"
                  aria-label="Close details"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Scrollable Panel Content */}
              <div className="flex-1 overflow-y-auto p-6 md:p-8 flex flex-col gap-8">
                {/* Image Gallery Showcase - "go deeper to see more images" */}
                {(() => {
                  const activeGallery = (selectedProduct.colors && selectedProduct.colors[selectedColorIndex]?.images) || selectedProduct.gallery || [];
                  
                  const currentImgIndex = activeImageIndex >= activeGallery.length ? 0 : activeImageIndex;

                  return (
                    <div className="flex flex-col gap-3">
                      <div className="relative w-full aspect-video bg-zinc-50/50 dark:bg-zinc-900/40 border border-border-custom rounded-[1.5rem] overflow-hidden flex items-center justify-center">
                        {activeGallery.length > 0 ? (
                          <Image
                            src={activeGallery[currentImgIndex] || "/placeholder.png"}
                            alt={`${selectedProduct.name} detail view`}
                            fill
                            sizes="(max-width: 768px) 100vw, 500px"
                            className={
                              isTransparentPNG(activeGallery[currentImgIndex])
                                ? "object-contain p-8"
                                : "object-cover w-full h-full"
                            }
                          />
                        ) : (
                          <div className="text-secondary-text text-xs">No images available</div>
                        )}
                        
                        {/* Left/Right image clickers */}
                        {activeGallery.length > 1 && (
                          <>
                            <button
                              onClick={() => setActiveImageIndex((prev) => (prev === 0 ? activeGallery.length - 1 : prev - 1))}
                              className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 dark:bg-zinc-950/90 border border-border-custom flex items-center justify-center hover:bg-white text-primary transition-colors cursor-pointer"
                            >
                              <CaretLeft size={16} />
                            </button>
                            <button
                              onClick={() => setActiveImageIndex((prev) => (prev === activeGallery.length - 1 ? 0 : prev + 1))}
                              className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 dark:bg-zinc-950/90 border border-border-custom flex items-center justify-center hover:bg-white text-primary transition-colors cursor-pointer"
                            >
                              <CaretRight size={16} />
                            </button>
                          </>
                        )}
                      </div>
                      
                      {/* Thumbnails row */}
                      {activeGallery.length > 1 && (
                        <div className="flex gap-2.5">
                          {activeGallery.map((img, idx) => (
                            <button
                              key={idx}
                              onClick={() => setActiveImageIndex(idx)}
                              className={`relative w-20 aspect-video rounded-lg overflow-hidden border bg-zinc-50/50 dark:bg-zinc-900/40 transition-all cursor-pointer ${
                                currentImgIndex === idx
                                  ? "border-primary dark:border-white ring-2 ring-primary/10 dark:ring-white/10"
                                  : "border-border-custom hover:border-secondary-text"
                              }`}
                            >
                              <Image
                                src={img || "/placeholder.png"}
                                alt="thumbnail"
                                fill
                                sizes="80px"
                                className={
                                  isTransparentPNG(img)
                                    ? "object-contain p-2"
                                    : "object-cover w-full h-full"
                                }
                              />
                            </button>
                          ))}
                        </div>
                      )}

                      {/* Color Selector */}
                      {selectedProduct.colors && selectedProduct.colors.length > 0 && (
                        <div className="flex flex-col gap-2 mt-2">
                          <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-secondary-text">
                            Select Color Variant
                          </span>
                          <div className="flex flex-wrap gap-2">
                            {selectedProduct.colors.map((color, idx) => (
                              <button
                                key={color.name}
                                onClick={() => {
                                  setSelectedColorIndex(idx);
                                  setActiveImageIndex(0);
                                }}
                                className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-semibold uppercase tracking-wider transition-all duration-200 cursor-pointer ${
                                  selectedColorIndex === idx
                                    ? "border-primary bg-primary/5 text-primary dark:border-white dark:bg-white/5 dark:text-white"
                                    : "border-border-custom hover:border-secondary-text text-secondary-text"
                                }`}
                              >
                                <span 
                                  className="w-3.5 h-3.5 rounded-full border border-black/10 dark:border-white/10 flex-shrink-0" 
                                  style={{ backgroundColor: color.hex }}
                                />
                                <span className="text-[10px] tracking-wide">{color.name}</span>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })()}

                {/* Description & Overview */}
                <div className="flex flex-col gap-3">
                  <h3 className="text-xs font-mono uppercase tracking-[0.2em] text-secondary-text">
                    Overview
                  </h3>
                  <p className="text-sm text-foreground leading-relaxed">
                    {selectedProduct.longDescription}
                  </p>
                </div>

                {/* Structured Features/Highlights List */}
                {selectedProduct.highlights && selectedProduct.highlights.length > 0 && (
                  <div className="flex flex-col gap-3 bg-zinc-50 dark:bg-zinc-900/50 p-5 rounded-sm border border-border-custom">
                    <h3 className="text-xs font-mono uppercase tracking-[0.2em] text-secondary-text">
                      Key Features
                    </h3>
                    <ul className="flex flex-col gap-2">
                      {selectedProduct.highlights.map((highlight, idx) => (
                        <li key={idx} className="flex items-start gap-2.5 text-xs text-foreground">
                          <Check size={14} className="text-emerald-600 dark:text-emerald-400 mt-0.5 flex-shrink-0" />
                          <span>{highlight}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Specifications - 2 column layout, editorial feel */}
                {selectedProduct.specs && selectedProduct.specs.length > 0 && (
                  <div className="flex flex-col gap-3">
                    <h3 className="text-xs font-mono uppercase tracking-[0.2em] text-secondary-text">
                      Technical Specifications
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-3 border-t border-border-custom pt-3 text-xs">
                      {selectedProduct.specs.map((spec, idx) => (
                        <div key={idx} className="flex justify-between items-center py-2 border-b border-border-custom/50">
                          <span className="font-medium text-secondary-text">{spec.name}</span>
                          <span className="font-mono text-primary text-right">{spec.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Pricing / Stock Summary */}
                <div className="flex items-center justify-between border-t border-b border-border-custom py-4">
                  <div className="flex flex-col">
                    <span className="text-[10px] font-mono text-secondary-text uppercase tracking-widest">
                      UNIT PRICE
                    </span>
                    <span className="text-xl font-mono font-bold text-primary">
                      KSh {(selectedProduct.price ?? 0).toLocaleString()}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs text-secondary-text">
                      Availability:{" "}
                      <span className="font-semibold text-primary">
                        {selectedProduct.stock > 0 ? `${selectedProduct.stock} units in Nairobi stock` : "Out of stock"}
                      </span>
                    </span>
                  </div>
                </div>

                {/* Checkout & M-Pesa Interactive Simulation */}
                <div className="flex flex-col gap-4 pt-2">
                  {checkoutStep === "idle" && (
                    <div className="flex flex-col gap-3">
                      {selectedProduct.stock > 0 ? (
                        <>
                          <div className="flex gap-3">
                            <button
                              onClick={() => addToCart(selectedProduct, selectedProduct.colors?.[selectedColorIndex]?.name)}
                              className="flex-1 bg-primary hover:bg-primary-hover text-white dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-100 text-xs font-semibold uppercase tracking-widest py-3 px-4 rounded-sm transition-all duration-200 active:scale-98 cursor-pointer flex items-center justify-center gap-1.5 font-sans"
                            >
                              Add to Cart
                            </button>
                            <button
                              onClick={() => setIsDirectCheckout(!isDirectCheckout)}
                              className={`flex-1 border text-xs font-semibold uppercase tracking-widest py-3 px-4 rounded-sm transition-all duration-200 active:scale-98 cursor-pointer flex items-center justify-center gap-1.5 font-sans ${
                                isDirectCheckout
                                  ? "bg-zinc-100 border-zinc-300 text-primary dark:bg-zinc-800 dark:border-zinc-700 dark:text-white"
                                  : "border-border-custom hover:border-primary text-secondary-text hover:text-primary dark:hover:text-white dark:hover:border-white"
                              }`}
                            >
                              {isDirectCheckout ? "Cancel" : "Buy Now"}
                            </button>
                          </div>

                          {isDirectCheckout && (
                            <motion.form
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              onSubmit={handleMpesaSubmit}
                              className="flex flex-col gap-3 pt-3 border-t border-border-custom/50 mt-1"
                            >
                              <div className="flex flex-col gap-1.5">
                                <label htmlFor="phone" className="text-[10px] font-mono uppercase tracking-wider text-secondary-text">
                                  Order directly with M-Pesa Express
                                </label>
                                <div className="flex gap-2">
                                  <input
                                    type="text"
                                    id="phone"
                                    placeholder="e.g. 0712345678"
                                    value={mpesaPhoneNumber}
                                    onChange={(e) => setMpesaPhoneNumber(e.target.value)}
                                    className="flex-1 text-sm border border-border-custom rounded-sm px-3 py-2 bg-background focus:border-primary outline-none"
                                  />
                                  <button
                                    type="submit"
                                    className="bg-primary hover:bg-primary-hover text-white dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-100 text-xs font-semibold uppercase tracking-widest px-5 py-2.5 rounded-sm transition-all duration-200 active:scale-98 cursor-pointer"
                                  >
                                    Order
                                  </button>
                                </div>
                                <p className="text-[10px] text-secondary-text">
                                  You will receive a secure M-Pesa PIN prompt on your phone to complete order.
                                </p>
                              </div>
                              {errorMessage && (
                                <p className="text-xs text-red-600 font-medium">{errorMessage}</p>
                              )}
                            </motion.form>
                          )}
                        </>
                      ) : (
                        <button
                          disabled
                          className="w-full bg-zinc-100 dark:bg-zinc-800 text-zinc-400 dark:text-zinc-500 text-xs font-semibold uppercase tracking-widest py-3 rounded-sm cursor-not-allowed flex items-center justify-center font-sans"
                        >
                          Out of stock
                        </button>
                      )}
                    </div>
                  )}

                  {checkoutStep === "loading" && (
                    <div className="flex flex-col items-center justify-center py-6 border border-border-custom border-dashed rounded-sm bg-zinc-50 dark:bg-zinc-900/30 gap-3">
                      <CircleNotch size={24} className="text-primary animate-spin" />
                      <div className="text-center">
                        <h4 className="text-sm font-semibold text-primary">Initiating M-Pesa Checkout</h4>
                        <p className="text-xs text-secondary-text mt-0.5">
                          Sending STK Push prompt to {mpesaPhoneNumber}...
                        </p>
                      </div>
                    </div>
                  )}

                  {checkoutStep === "success" && (
                    <div className="flex flex-col items-center justify-center py-6 border border-emerald-600/30 border-dashed rounded-sm bg-emerald-50/50 dark:bg-emerald-950/10 gap-3 text-center p-4">
                      <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center">
                        <Check size={18} />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-emerald-800 dark:text-emerald-400">
                          M-Pesa STK Push Sent
                        </h4>
                        <p className="text-xs text-emerald-700/80 dark:text-emerald-500/80 mt-1 max-w-xs mx-auto">
                          Check your phone for a dialog requesting your M-Pesa PIN for KSh {(selectedProduct.price ?? 0).toLocaleString()}.
                        </p>
                      </div>
                      <button
                        onClick={() => setCheckoutStep("idle")}
                        className="text-xs font-semibold uppercase tracking-widest text-primary underline mt-2 cursor-pointer"
                      >
                        Reset / Order Another
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Cart Drawer Slide-over Panel */}
      <AnimatePresence>
        {isCartOpen && (
          <>
            {/* Backdrop Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCartOpen(false)}
              className="fixed inset-0 z-50 bg-black backdrop-blur-xs"
            />

            {/* Slide-over Drawer */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 220 }}
              className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-xl bg-background border-l border-border-custom shadow-2xl flex flex-col overflow-hidden"
            >
              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b border-border-custom">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-secondary-text">
                    Your Studio Bag
                  </span>
                  <h2 className="text-xl font-bold text-primary mt-1 animate-pulse-once">
                    Shopping Cart ({cartTotalItems})
                  </h2>
                </div>
                <button
                  onClick={() => setIsCartOpen(false)}
                  className="w-8 h-8 rounded-full border border-border-custom flex items-center justify-center hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors cursor-pointer"
                  aria-label="Close cart"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Scrollable Cart Content */}
              {cart.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
                  <ShoppingBag size={48} className="text-secondary-text mb-4 opacity-40 animate-bounce-subtle" />
                  <h3 className="text-base font-semibold text-primary">Your cart is empty</h3>
                  <p className="text-xs text-secondary-text max-w-xs mt-1 leading-relaxed">
                    Explore our curated catalog of computing and mobile tools to add instruments.
                  </p>
                  <button
                    onClick={() => setIsCartOpen(false)}
                    className="mt-6 text-xs uppercase tracking-widest bg-primary hover:bg-primary-hover text-white dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-100 px-6 py-2.5 rounded-sm font-semibold transition-all cursor-pointer font-sans"
                  >
                    Browse Catalog
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex-1 overflow-y-auto p-6 md:p-8 flex flex-col gap-6">
                    {cart.map((item) => (
                      <div
                        key={`${item.product.id}-${item.color || ""}`}
                        className="flex gap-4 items-center pb-6 border-b border-border-custom last:border-b-0"
                      >
                        {/* Product Image */}
                        <div className="relative w-20 h-20 bg-zinc-50/50 dark:bg-zinc-900/40 border border-border-custom rounded-lg overflow-hidden flex items-center justify-center flex-shrink-0">
                          <Image
                            src={item.product.image || "/placeholder.png"}
                            alt={item.product.name}
                            fill
                            sizes="80px"
                            className={
                              isTransparentPNG(item.product.image)
                                ? "object-contain p-2"
                                : "object-cover w-full h-full"
                            }
                          />
                        </div>

                        {/* Details & Controls */}
                        <div className="flex-1 flex flex-col justify-between">
                          <div className="flex justify-between items-start gap-2">
                            <div>
                              <span className="text-[9px] font-mono uppercase tracking-wider text-secondary-text">
                                {item.product.brand}
                              </span>
                              <h4 className="text-sm font-bold text-primary leading-tight">
                                {item.product.name}
                              </h4>
                              {item.color && (
                                <span className="text-[10px] text-secondary-text font-mono mt-1 block">
                                  Color: {item.color}
                                </span>
                              )}
                            </div>
                            <button
                              onClick={() => removeFromCart(item.product.id, item.color)}
                              className="text-secondary-text hover:text-red-500 transition-colors p-1 cursor-pointer"
                              aria-label="Remove item"
                            >
                              <Trash size={16} />
                            </button>
                          </div>

                          <div className="flex items-center justify-between mt-3">
                            {/* Quantity Selector */}
                            <div className="flex items-center border border-border-custom rounded-sm bg-zinc-50 dark:bg-zinc-900/50">
                              <button
                                onClick={() => updateQuantity(item.product.id, item.color, item.quantity - 1)}
                                className="w-7 h-7 flex items-center justify-center text-secondary-text hover:text-primary transition-colors disabled:opacity-50 cursor-pointer"
                                aria-label="Decrease quantity"
                              >
                                <Minus size={12} />
                              </button>
                              <span className="w-8 text-center text-xs font-mono font-semibold text-primary">
                                {item.quantity}
                              </span>
                              <button
                                onClick={() => updateQuantity(item.product.id, item.color, item.quantity + 1)}
                                disabled={item.quantity >= item.product.stock}
                                className="w-7 h-7 flex items-center justify-center text-secondary-text hover:text-primary transition-colors disabled:opacity-50 cursor-pointer"
                                aria-label="Increase quantity"
                              >
                                <Plus size={12} />
                              </button>
                            </div>

                            {/* Item Total */}
                            <span className="text-xs font-mono font-bold text-primary">
                              KSh {((item.product.price ?? 0) * item.quantity).toLocaleString()}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Cart Footer */}
                  <div className="border-t border-border-custom p-6 bg-zinc-50/50 dark:bg-zinc-900/10 flex flex-col gap-4">
                    <div className="flex flex-col gap-2">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-secondary-text">Subtotal</span>
                        <span className="font-mono font-bold text-primary text-sm">
                          KSh {cartSubtotal.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex justify-between items-center text-[10px]">
                        <span className="text-secondary-text">Delivery (Nairobi)</span>
                        <span className="text-emerald-600 dark:text-emerald-400 font-semibold">Free</span>
                      </div>
                      <div className="border-t border-border-custom my-1" />
                      <div className="flex justify-between items-center text-sm font-bold">
                        <span className="text-primary">Total</span>
                        <span className="font-mono text-primary text-base">
                          KSh {cartSubtotal.toLocaleString()}
                        </span>
                      </div>
                    </div>

                    {/* M-Pesa Checkout simulator in cart */}
                    <div className="flex flex-col gap-3 pt-2">
                      {cartCheckoutStep === "idle" && (
                        <form onSubmit={handleCartMpesaSubmit} className="flex flex-col gap-3">
                          <div className="flex flex-col gap-1.5">
                            <label htmlFor="cartPhone" className="text-xs font-medium text-primary">
                              Checkout with M-Pesa Express
                            </label>
                            <div className="flex gap-2">
                              <input
                                type="text"
                                id="cartPhone"
                                placeholder="e.g. 0712345678"
                                value={cartMpesaPhoneNumber}
                                onChange={(e) => setCartMpesaPhoneNumber(e.target.value)}
                                className="flex-1 text-sm border border-border-custom rounded-sm px-3 py-2 bg-background focus:border-primary outline-none"
                              />
                              <button
                                type="submit"
                                className="bg-primary hover:bg-primary-hover text-white dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-100 text-xs font-semibold uppercase tracking-widest px-5 py-2.5 rounded-sm transition-all duration-200 active:scale-98 cursor-pointer font-sans"
                              >
                                Checkout
                              </button>
                            </div>
                            <p className="text-[10px] text-secondary-text">
                              All order processing is VAT inclusive. Pay securely via STK push.
                            </p>
                          </div>
                          {cartErrorMessage && (
                            <p className="text-xs text-red-600 font-medium">{cartErrorMessage}</p>
                          )}
                        </form>
                      )}

                      {cartCheckoutStep === "loading" && (
                        <div className="flex flex-col items-center justify-center py-6 border border-border-custom border-dashed rounded-sm bg-zinc-50 dark:bg-zinc-900/30 gap-3">
                          <CircleNotch size={24} className="text-primary animate-spin" />
                          <div className="text-center">
                            <h4 className="text-sm font-semibold text-primary">Initiating Cart Checkout</h4>
                            <p className="text-xs text-secondary-text mt-0.5">
                              Sending STK Push for KSh {cartSubtotal.toLocaleString()}...
                            </p>
                          </div>
                        </div>
                      )}

                      {cartCheckoutStep === "success" && (
                        <div className="flex flex-col items-center justify-center py-6 border border-emerald-600/30 border-dashed rounded-sm bg-emerald-50/50 dark:bg-emerald-950/10 gap-3 text-center p-4">
                          <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center">
                            <Check size={18} />
                          </div>
                          <div>
                            <h4 className="text-sm font-bold text-emerald-800 dark:text-emerald-400">
                              Cart STK Push Sent!
                            </h4>
                            <p className="text-xs text-emerald-700/80 dark:text-emerald-500/80 mt-1 max-w-xs mx-auto font-sans">
                              Check your phone for a dialog requesting your M-Pesa PIN for KSh {cartSubtotal.toLocaleString()}.
                            </p>
                          </div>
                          <button
                            onClick={() => {
                              setCartCheckoutStep("idle");
                              setIsCartOpen(false);
                            }}
                            className="text-xs font-semibold uppercase tracking-widest text-primary underline mt-2 cursor-pointer font-sans"
                          >
                            Continue Shopping
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Wishlist Drawer Slide-over Panel */}
      <AnimatePresence>
        {isWishlistOpen && (
          <>
            {/* Backdrop Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsWishlistOpen(false)}
              className="fixed inset-0 z-50 bg-black backdrop-blur-xs"
            />

            {/* Slide-over Drawer */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 220 }}
              className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-xl bg-background border-l border-border-custom shadow-2xl flex flex-col overflow-hidden"
            >
              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b border-border-custom">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-secondary-text">
                    Your Saved Items
                  </span>
                  <h2 className="text-xl font-bold text-primary mt-1">
                    Wishlist ({wishlist.length})
                  </h2>
                </div>
                <button
                  onClick={() => setIsWishlistOpen(false)}
                  className="w-8 h-8 rounded-full border border-border-custom flex items-center justify-center hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors cursor-pointer"
                  aria-label="Close wishlist"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Scrollable Wishlist Content */}
              {wishlist.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
                  <Heart size={48} className="text-secondary-text mb-4 opacity-40 animate-pulse text-red-500" />
                  <h3 className="text-base font-semibold text-primary">Your wishlist is empty</h3>
                  <p className="text-xs text-secondary-text max-w-xs mt-1 leading-relaxed">
                    Explore our curated catalog of computing and mobile tools to add items to your wishlist.
                  </p>
                  <button
                    onClick={() => setIsWishlistOpen(false)}
                    className="mt-6 text-xs uppercase tracking-widest bg-primary hover:bg-primary-hover text-white dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-100 px-6 py-2.5 rounded-sm font-semibold transition-all cursor-pointer font-sans"
                  >
                    Browse Catalog
                  </button>
                </div>
              ) : (
                <div className="flex-1 overflow-y-auto p-6 md:p-8 flex flex-col gap-6">
                  {wishlist.map((productId) => {
                    const product = products.find((p) => p.id === productId);
                    if (!product) return null;

                    return (
                      <div
                        key={product.id}
                        className="flex gap-4 items-center pb-6 border-b border-border-custom last:border-b-0 font-sans"
                      >
                        {/* Product Image */}
                        <div className="relative w-20 h-20 bg-zinc-50/50 dark:bg-zinc-900/40 border border-border-custom rounded-lg overflow-hidden flex items-center justify-center flex-shrink-0">
                          <Image
                            src={product.image || "/placeholder.png"}
                            alt={product.name}
                            fill
                            sizes="80px"
                            className={
                              isTransparentPNG(product.image)
                                ? "object-contain p-2"
                                : "object-cover w-full h-full"
                            }
                          />
                        </div>

                        {/* Details & Actions */}
                        <div className="flex-1 flex flex-col justify-between">
                          <div className="flex justify-between items-start gap-2">
                            <div>
                              <span className="text-[9px] font-mono uppercase tracking-wider text-secondary-text">
                                {product.brand}
                              </span>
                              <h4 className="text-sm font-bold text-primary dark:text-zinc-100 leading-tight">
                                {product.name}
                              </h4>
                              <span className="text-xs font-mono font-bold text-primary dark:text-zinc-200 mt-1 block">
                                KSh {product.price.toLocaleString()}
                              </span>
                            </div>
                            <button
                              onClick={() => toggleWishlist(product.id)}
                              className="text-secondary-text hover:text-red-500 transition-colors p-1 cursor-pointer"
                              aria-label="Remove item"
                            >
                              <Trash size={16} />
                            </button>
                          </div>

                          <div className="flex gap-2 mt-3">
                            <button
                              onClick={() => {
                                const defaultColor = product.colors && product.colors.length > 0 ? product.colors[0].name : undefined;
                                addToCart(product, defaultColor);
                              }}
                              className="flex-1 text-[10px] uppercase tracking-widest bg-primary hover:bg-primary-hover text-white dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-100 py-1.5 rounded-sm font-semibold transition-all cursor-pointer font-sans text-center"
                            >
                              Add to Bag
                            </button>
                            <button
                              onClick={() => {
                                selectProduct(product);
                                setIsWishlistOpen(false);
                              }}
                              className="flex-1 text-[10px] uppercase tracking-widest border border-border-custom hover:bg-zinc-100 dark:hover:bg-zinc-900 text-primary dark:text-zinc-200 py-1.5 rounded-sm font-semibold transition-all cursor-pointer font-sans text-center"
                            >
                              View Specs
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Success/Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 px-5 py-3 rounded-sm shadow-xl flex items-center gap-4 text-xs font-medium border border-zinc-800 dark:border-zinc-200"
          >
            <span className="font-sans">{toastMessage}</span>
            <button
              onClick={() => {
                setToastMessage(null);
                setIsCartOpen(true);
              }}
              className="text-emerald-400 dark:text-emerald-600 underline font-semibold hover:text-emerald-300 dark:hover:text-emerald-700 uppercase tracking-wider text-[10px] cursor-pointer font-sans"
            >
              View Cart
            </button>
          </motion.div>
        )}
      </AnimatePresence>
      {/* Mobile Filter Drawer Slide-over Panel */}
      <AnimatePresence>
        {isFilterDrawerOpen && (
          <>
            {/* Backdrop Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsFilterDrawerOpen(false)}
              className="fixed inset-0 z-50 bg-black backdrop-blur-xs"
            />

            {/* Slide-over Drawer */}
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 220 }}
              className="fixed left-0 top-0 bottom-0 z-50 w-full max-w-sm bg-background border-r border-border-custom shadow-2xl flex flex-col overflow-hidden"
            >
              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b border-border-custom">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-secondary-text">
                    Filter Instruments
                  </span>
                  <h2 className="text-xl font-bold text-primary mt-1">
                    Catalog Filters
                  </h2>
                </div>
                <button
                  onClick={() => setIsFilterDrawerOpen(false)}
                  className="w-8 h-8 rounded-full border border-border-custom flex items-center justify-center hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors cursor-pointer"
                  aria-label="Close filters"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Scrollable Filters */}
              <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6 no-scrollbar">
                {renderFilters()}
              </div>

              {/* Footer */}
              <div className="border-t border-border-custom p-6 bg-zinc-50/50 dark:bg-zinc-900/10 flex flex-col gap-3">
                <button
                  onClick={() => setIsFilterDrawerOpen(false)}
                  className="w-full bg-primary hover:bg-primary-hover text-white dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-100 text-xs font-semibold uppercase tracking-widest py-3 px-4 rounded-sm transition-all duration-200 active:scale-98 cursor-pointer flex items-center justify-center font-sans"
                >
                  Show Results ({filteredProducts.length})
                </button>
                {activeFiltersCount > 0 && (
                  <button
                    onClick={() => {
                      handleClearAllFilters();
                      setIsFilterDrawerOpen(false);
                    }}
                    className="w-full border border-border-custom text-secondary-text hover:text-primary dark:hover:text-white text-xs font-semibold uppercase tracking-widest py-3 px-4 rounded-sm transition-all duration-200 cursor-pointer flex items-center justify-center font-sans bg-transparent"
                  >
                    Clear All Filters
                  </button>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <AiAssistant />
    </div>
  );
}

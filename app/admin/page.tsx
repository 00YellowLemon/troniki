"use client";

import React, { useEffect, useState, useMemo } from "react";
import { useAuth } from "../context/AuthContext";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { 
  CircleNotch, 
  SignOut, 
  Package, 
  Storefront, 
  Coins, 
  PencilSimple, 
  Trash,
  Plus,
  Minus,
  Check, 
  X,
  Sun,
  Moon,
  ArrowLeft,
  UploadSimple,
  LinkSimple,
  ListPlus,
  TrashSimple
} from "@phosphor-icons/react";
import { Product, ProductSpec, ColorVariant } from "../products";
import { 
  getProductsFromFirestore, 
  addProductInFirestore, 
  updateProductInFirestore, 
  deleteProductFromFirestore,
  uploadProductImageFile 
} from "../firestoreService";

export default function AdminPage() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const [theme, setTheme] = useState<"light" | "dark">("light");

  // Catalog State
  const [productsList, setProductsList] = useState<Product[]>([]);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [adminToast, setAdminToast] = useState<string | null>(null);

  // Drawer Edit/Add State
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [drawerMode, setDrawerMode] = useState<"add" | "edit">("add");
  const [editingProductId, setEditingProductId] = useState<string | null>(null);

  // Product Form Fields
  const [formId, setFormId] = useState("");
  const [formName, setFormName] = useState("");
  const [formBrand, setFormBrand] = useState("");
  const [formCategory, setFormCategory] = useState<"phones" | "laptops">("phones");
  const [formPrice, setFormPrice] = useState<number>(0);
  const [formStock, setFormStock] = useState<number>(0);
  const [formDescription, setFormDescription] = useState("");
  const [formLongDescription, setFormLongDescription] = useState("");
  const [formHighlights, setFormHighlights] = useState<string[]>([]);
  const [newHighlight, setNewHighlight] = useState("");
  const [formSpecs, setFormSpecs] = useState<ProductSpec[]>([]);
  const [newSpecName, setNewSpecName] = useState("");
  const [newSpecValue, setNewSpecValue] = useState("");
  
  // Colors & Images Form Fields
  const [formColors, setFormColors] = useState<ColorVariant[]>([]);
  const [newColorName, setNewColorName] = useState("");
  const [newColorHex, setNewColorHex] = useState("#000000");

  // Inline stock editor
  const [editingStockId, setEditingStockId] = useState<string | null>(null);
  const [editingStockVal, setEditingStockVal] = useState<number>(0);

  // Sync theme & load catalog
  useEffect(() => {
    const isDark = document.documentElement.classList.contains("dark");
    setTheme(isDark ? "dark" : "light");
    fetchCatalog();
  }, []);

  const fetchCatalog = async () => {
    setLoadingCatalog(true);
    try {
      const data = await getProductsFromFirestore();
      setProductsList(data);
    } catch (e) {
      console.error("Error loading products", e);
    } finally {
      setLoadingCatalog(false);
    }
  };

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

  // Auth Protection
  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login?redirect=/admin");
    }
  }, [user, loading, router]);

  // Toast automatic dismiss
  useEffect(() => {
    if (adminToast) {
      const timer = setTimeout(() => {
        setAdminToast(null);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [adminToast]);

  const handleLogout = async () => {
    try {
      await logout();
      router.push("/");
    } catch (err) {
      console.error("Failed to log out", err);
    }
  };

  // Metrics computation
  const totalInstruments = productsList.length;
  const totalStock = productsList.reduce((sum, p) => sum + p.stock, 0);
  const totalValue = productsList.reduce((sum, p) => sum + (p.price * p.stock), 0);
  const activeBrands = Array.from(new Set(productsList.map(p => p.brand))).length;

  // Open Drawer for Add Product
  const handleOpenAddDrawer = () => {
    setDrawerMode("add");
    setEditingProductId(null);
    setFormId("");
    setFormName("");
    setFormBrand("");
    setFormCategory("phones");
    setFormPrice(0);
    setFormStock(0);
    setFormDescription("");
    setFormLongDescription("");
    setFormHighlights([]);
    setNewHighlight("");
    setFormSpecs([]);
    setNewSpecName("");
    setNewSpecValue("");
    setFormColors([]);
    setIsDrawerOpen(true);
  };

  // Open Drawer for Edit Product
  const handleOpenEditDrawer = (product: Product) => {
    setDrawerMode("edit");
    setEditingProductId(product.id);
    setFormId(product.id);
    setFormName(product.name);
    setFormBrand(product.brand);
    setFormCategory(product.category);
    setFormPrice(product.price);
    setFormStock(product.stock);
    setFormDescription(product.description);
    setFormLongDescription(product.longDescription || "");
    setFormHighlights(product.highlights || []);
    setNewHighlight("");
    setFormSpecs(product.specs || []);
    setNewSpecName("");
    setNewSpecValue("");
    setFormColors(product.colors || []);
    setIsDrawerOpen(true);
  };

  // Quick Inline Stock Update
  const startEditingStock = (product: Product) => {
    setEditingStockId(product.id);
    setEditingStockVal(product.stock);
  };

  const saveInlineStock = async (id: string) => {
    try {
      await updateProductInFirestore(id, { stock: editingStockVal });
      setProductsList(prev => 
        prev.map(p => p.id === id ? { ...p, stock: editingStockVal } : p)
      );
      setAdminToast(`Stock level successfully updated.`);
      setEditingStockId(null);
    } catch (e) {
      console.error(e);
      setAdminToast(`Failed to update stock.`);
    }
  };

  // Highlight list helpers
  const addHighlight = () => {
    if (newHighlight.trim()) {
      setFormHighlights(prev => [...prev, newHighlight.trim()]);
      setNewHighlight("");
    }
  };
  const removeHighlight = (index: number) => {
    setFormHighlights(prev => prev.filter((_, i) => i !== index));
  };

  // Spec list helpers
  const addSpec = () => {
    if (newSpecName.trim() && newSpecValue.trim()) {
      setFormSpecs(prev => [...prev, { name: newSpecName.trim(), value: newSpecValue.trim() }]);
      setNewSpecName("");
      setNewSpecValue("");
    }
  };
  const removeSpec = (index: number) => {
    setFormSpecs(prev => prev.filter((_, i) => i !== index));
  };

  // Color variant helpers
  const addColorVariant = () => {
    if (newColorName.trim()) {
      // Avoid duplicate colors
      if (formColors.some(c => c.name.toLowerCase() === newColorName.toLowerCase())) {
        alert("Color variant name already exists.");
        return;
      }
      setFormColors(prev => [...prev, { name: newColorName.trim(), hex: newColorHex, images: [] }]);
      setNewColorName("");
    }
  };

  const removeColorVariant = (index: number) => {
    setFormColors(prev => prev.filter((_, i) => i !== index));
  };

  // Image upload within a color variant
  const handleUploadImage = async (colorIndex: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const file = files[0];

    // Create a temporary ID if we are creating a new product
    const pId = formId.trim() || "temp-product-" + Math.random().toString(36).substr(2, 9);
    const color = formColors[colorIndex];

    setAdminToast(`Uploading ${file.name}...`);
    try {
      const url = await uploadProductImageFile(pId, color.name, file);
      
      // Append to variant images
      setFormColors(prev => prev.map((c, idx) => {
        if (idx === colorIndex) {
          return { ...c, images: [...c.images, url] };
        }
        return c;
      }));
      setAdminToast(`Uploaded successfully.`);
    } catch (err: any) {
      console.error("Storage upload failed, fallback used.", err);
      // Fallback: Convert to Base64 or use placeholder
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          const base64Url = event.target.result as string;
          setFormColors(prev => prev.map((c, idx) => {
            if (idx === colorIndex) {
              return { ...c, images: [...c.images, base64Url] };
            }
            return c;
          }));
          setAdminToast(`Upload saved locally (base64 fallback).`);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Direct Image URL entry for a color variant
  const handleAddImageUrl = (colorIndex: number) => {
    const url = prompt("Enter the direct image URL:");
    if (!url) return;
    
    setFormColors(prev => prev.map((c, idx) => {
      if (idx === colorIndex) {
        return { ...c, images: [...c.images, url.trim()] };
      }
      return c;
    }));
  };

  // Delete specific image URL from color variant
  const handleRemoveImage = (colorIndex: number, imgIndex: number) => {
    setFormColors(prev => prev.map((c, idx) => {
      if (idx === colorIndex) {
        return { ...c, images: c.images.filter((_, i) => i !== imgIndex) };
      }
      return c;
    }));
  };

  // Handle Form Submit (Add / Save Edit)
  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formName.trim() || !formBrand.trim()) {
      alert("Name and Brand are required fields.");
      return;
    }

    // Auto-generate ID on ADD
    let pId = formId.trim();
    if (drawerMode === "add") {
      pId = formName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
      if (!pId) pId = "product-" + Date.now();
      // Check duplicate ID
      if (productsList.some(p => p.id === pId)) {
        pId = `${pId}-${Math.floor(Math.random() * 1000)}`;
      }
    }

    // Extract main image and full gallery from color variants
    let mainImage = "/placeholder.png";
    let gallery: string[] = [];

    if (formColors.length > 0) {
      // Main image is the first image of the first color variant
      const firstColorWithImg = formColors.find(c => c.images.length > 0);
      if (firstColorWithImg) {
        mainImage = firstColorWithImg.images[0];
      }
      // Gallery is all images combined
      formColors.forEach(c => {
        gallery = [...gallery, ...c.images];
      });
    }

    // Fallbacks if no color images uploaded
    if (gallery.length === 0) {
      // Try unsplash matching name
      const query = encodeURIComponent(`${formBrand} ${formName}`);
      mainImage = `https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=80`;
      gallery = [mainImage];
    }

    const payload: Product = {
      id: pId,
      name: formName.trim(),
      brand: formBrand.trim(),
      category: formCategory,
      price: formPrice,
      stock: formStock,
      description: formDescription.trim(),
      longDescription: formLongDescription.trim(),
      highlights: formHighlights,
      specs: formSpecs,
      colors: formColors,
      image: mainImage,
      gallery: gallery
    };

    setAdminToast("Saving product data...");
    try {
      if (drawerMode === "add") {
        await addProductInFirestore(payload);
        setProductsList(prev => [payload, ...prev]);
        setAdminToast(`Successfully added "${payload.name}".`);
      } else {
        await updateProductInFirestore(pId, payload);
        setProductsList(prev => prev.map(p => p.id === pId ? payload : p));
        setAdminToast(`Successfully updated "${payload.name}".`);
      }
      setIsDrawerOpen(false);
    } catch (err) {
      console.error(err);
      setAdminToast("Error writing to database.");
    }
  };

  // Handle Delete Product
  const handleDeleteProduct = async (product: Product) => {
    const confirmDelete = window.confirm(`Are you sure you want to permanently delete ${product.name}?`);
    if (!confirmDelete) return;

    setAdminToast(`Deleting ${product.name}...`);
    try {
      await deleteProductFromFirestore(product.id);
      setProductsList(prev => prev.filter(p => p.id !== product.id));
      setAdminToast(`Deleted ${product.name} from catalog.`);
    } catch (err) {
      console.error(err);
      setAdminToast(`Failed to delete product.`);
    }
  };

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center flex-col gap-4">
        <CircleNotch size={32} className="text-primary animate-spin" />
        <span className="text-xs font-mono uppercase tracking-widest text-secondary-text animate-pulse">
          Verifying credentials...
        </span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans relative selection:bg-primary selection:text-white">
      {/* Admin Header */}
      <header className="sticky top-0 z-40 w-full h-18 bg-background/80 backdrop-blur-md border-b border-border-custom flex items-center justify-between px-6 md:px-12">
        <div className="flex items-center gap-4">
          <Link href="/" className="text-xl font-bold tracking-tight text-primary flex items-center gap-1.5">
            /ifon<span className="text-accent">.</span>
          </Link>
          <div className="h-4 w-px bg-border-custom" />
          <span className="text-[10px] font-mono tracking-widest uppercase bg-zinc-100 dark:bg-zinc-900 border border-border-custom px-2 py-0.5 rounded text-secondary-text">
            Admin Portal
          </span>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-3 border border-border-custom rounded-full pl-2.5 pr-4 py-1 bg-zinc-50 dark:bg-zinc-900/50">
            {user.photoURL ? (
              <div className="relative w-6 h-6 rounded-full overflow-hidden border border-border-custom">
                <Image
                  src={user.photoURL}
                  alt={user.displayName || "User avatar"}
                  fill
                  sizes="24px"
                  className="object-cover"
                />
              </div>
            ) : (
              <div className="w-6 h-6 rounded-full bg-primary text-white dark:bg-white dark:text-zinc-950 flex items-center justify-center text-[10px] font-bold">
                {user.email ? user.email.slice(0, 2).toUpperCase() : "AD"}
              </div>
            )}
            <div className="flex flex-col text-left">
              <span className="text-[10px] font-bold text-primary max-w-[120px] truncate leading-tight">
                {user.displayName || "Admin User"}
              </span>
              <span className="text-[9px] text-secondary-text max-w-[120px] truncate leading-none">
                {user.email}
              </span>
            </div>
          </div>

          <button
            onClick={toggleTheme}
            className="w-9 h-9 rounded-md border border-border-custom flex items-center justify-center text-secondary-text hover:text-primary hover:border-primary transition-all duration-200 bg-background dark:bg-zinc-900/50 cursor-pointer"
            aria-label="Toggle color theme"
          >
            {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
          </button>

          <button
            onClick={handleLogout}
            className="h-9 px-4 rounded-md border border-border-custom hover:border-red-500 hover:text-red-500 transition-all duration-200 bg-background dark:bg-zinc-900/50 cursor-pointer text-xs font-semibold uppercase tracking-widest flex items-center gap-2"
          >
            <SignOut size={14} />
            <span className="hidden md:inline">Log Out</span>
          </button>
        </div>
      </header>

      {/* Admin Content Area */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-6 md:px-12 py-10 md:py-16 flex flex-col gap-12">
        
        {/* Navigation & Welcome */}
        <section className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border-custom pb-6">
          <div className="flex flex-col gap-1">
            <h1 className="text-2xl font-bold tracking-tight text-primary">
              Nairobi Hub Catalog Dashboard
            </h1>
            <p className="text-xs text-secondary-text">
              Add, update, and delete instruments from the Firestore database, and manage color variant galleries.
            </p>
          </div>
          
          <div className="flex items-center gap-4">
            <button
              onClick={handleOpenAddDrawer}
              className="h-9 px-5 bg-primary hover:bg-primary-hover text-white dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-100 text-xs font-semibold uppercase tracking-widest rounded-sm transition-all flex items-center gap-2 cursor-pointer shadow-sm active:scale-98"
            >
              <Plus size={14} />
              Add Product
            </button>
            <Link 
              href="/"
              className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-secondary-text hover:text-primary transition-colors font-semibold"
            >
              <ArrowLeft size={14} />
              Storefront
            </Link>
          </div>
        </section>

        {/* Analytics Statistics Row */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          
          <div className="bg-zinc-200/40 dark:bg-zinc-900/40 p-2.5 rounded-[1.5rem] border border-zinc-200/50 dark:border-zinc-800/50">
            <div className="bg-white dark:bg-zinc-900 rounded-[calc(1.5rem-0.625rem)] border border-zinc-200/30 dark:border-zinc-800/30 p-6 flex items-center justify-between">
              <div className="flex flex-col gap-1">
                <span className="text-[9px] font-mono tracking-widest uppercase text-secondary-text">
                  CATALOG ITEMS
                </span>
                <span className="text-2xl font-bold text-primary font-mono leading-none">
                  {totalInstruments}
                </span>
                <span className="text-[9px] text-emerald-600 dark:text-emerald-400 font-medium">
                  {activeBrands} Brands Active
                </span>
              </div>
              <div className="w-10 h-10 bg-primary/5 dark:bg-white/5 rounded-full flex items-center justify-center text-primary">
                <Storefront size={20} />
              </div>
            </div>
          </div>

          <div className="bg-zinc-200/40 dark:bg-zinc-900/40 p-2.5 rounded-[1.5rem] border border-zinc-200/50 dark:border-zinc-800/50">
            <div className="bg-white dark:bg-zinc-900 rounded-[calc(1.5rem-0.625rem)] border border-zinc-200/30 dark:border-zinc-800/30 p-6 flex items-center justify-between">
              <div className="flex flex-col gap-1">
                <span className="text-[9px] font-mono tracking-widest uppercase text-secondary-text">
                  TOTAL PHYSICAL STOCK
                </span>
                <span className="text-2xl font-bold text-primary font-mono leading-none">
                  {totalStock}
                </span>
                <span className="text-[9px] text-secondary-text">
                  Units in Kilimani Hub
                </span>
              </div>
              <div className="w-10 h-10 bg-primary/5 dark:bg-white/5 rounded-full flex items-center justify-center text-primary">
                <Package size={20} />
              </div>
            </div>
          </div>

          <div className="bg-zinc-200/40 dark:bg-zinc-900/40 p-2.5 rounded-[1.5rem] border border-zinc-200/50 dark:border-zinc-800/50">
            <div className="bg-white dark:bg-zinc-900 rounded-[calc(1.5rem-0.625rem)] border border-zinc-200/30 dark:border-zinc-800/30 p-6 flex items-center justify-between">
              <div className="flex flex-col gap-1">
                <span className="text-[9px] font-mono tracking-widest uppercase text-secondary-text">
                  VALUATION ESTIMATE
                </span>
                <span className="text-xl font-bold text-primary font-mono leading-none truncate max-w-[150px]">
                  KSh {totalValue.toLocaleString()}
                </span>
                <span className="text-[9px] text-emerald-600 dark:text-emerald-400 font-medium">
                  VAT Inclusive
                </span>
              </div>
              <div className="w-10 h-10 bg-primary/5 dark:bg-white/5 rounded-full flex items-center justify-center text-primary">
                <Coins size={20} />
              </div>
            </div>
          </div>

          <div className="bg-zinc-200/40 dark:bg-zinc-900/40 p-2.5 rounded-[1.5rem] border border-zinc-200/50 dark:border-zinc-800/50">
            <div className="bg-white dark:bg-zinc-900 rounded-[calc(1.5rem-0.625rem)] border border-zinc-200/30 dark:border-zinc-800/30 p-6 flex items-center justify-between">
              <div className="flex flex-col gap-1">
                <span className="text-[9px] font-mono tracking-widest uppercase text-secondary-text">
                  DB CONNECTION
                </span>
                <span className="text-lg font-bold text-primary uppercase tracking-wider leading-none">
                  FIRESTORE
                </span>
                <span className="text-[9px] text-emerald-600 dark:text-emerald-400 font-medium">
                  Live Cloud Sync
                </span>
              </div>
              <div className="w-10 h-10 bg-emerald-500/10 rounded-full flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              </div>
            </div>
          </div>

        </section>

        {/* Interactive Stock Management Table Section */}
        <section className="flex flex-col gap-6">
          <div className="flex flex-col">
            <h2 className="text-lg font-bold tracking-tight text-primary">
              Physical Catalog Manager
            </h2>
            <p className="text-xs text-secondary-text">
              Detailed breakdown of items in store. Use actions to edit attributes, delete items, or manage stock level.
            </p>
          </div>

          {loadingCatalog ? (
            <div className="flex items-center justify-center py-20 border border-border-custom border-dashed rounded bg-zinc-50/50 dark:bg-zinc-900/10 gap-3">
              <CircleNotch size={20} className="text-primary animate-spin" />
              <span className="text-xs font-mono text-secondary-text uppercase">Loading catalog data...</span>
            </div>
          ) : (
            <div className="border border-border-custom rounded-sm overflow-hidden bg-white dark:bg-zinc-900/30">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-border-custom bg-zinc-50 dark:bg-zinc-900/50 text-[10px] font-mono uppercase text-secondary-text tracking-wider">
                      <th className="px-6 py-4 font-semibold">Instrument Details</th>
                      <th className="px-6 py-4 font-semibold">Brand</th>
                      <th className="px-6 py-4 font-semibold">Category</th>
                      <th className="px-6 py-4 font-semibold">Unit Price</th>
                      <th className="px-6 py-4 font-semibold text-center w-[160px]">Stock Level</th>
                      <th className="px-6 py-4 font-semibold">Colors</th>
                      <th className="px-6 py-4 font-semibold text-right w-[150px]">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-custom/50">
                    {productsList.map((product) => (
                      <tr 
                        key={product.id} 
                        className="hover:bg-zinc-50/50 dark:hover:bg-zinc-900/10 transition-colors"
                      >
                        {/* Name & Avatar mockup */}
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="relative w-10 h-10 bg-zinc-50 dark:bg-zinc-900 border border-border-custom rounded-md overflow-hidden flex items-center justify-center flex-shrink-0">
                              <Image
                                src={product.image || "/placeholder.png"}
                                alt={product.name}
                                fill
                                sizes="40px"
                                className="object-contain p-1"
                              />
                            </div>
                            <div>
                              <span className="font-bold text-primary block leading-tight">
                                {product.name}
                              </span>
                              <span className="text-[10px] text-secondary-text font-mono">
                                ID: {product.id}
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* Brand */}
                        <td className="px-6 py-4 text-primary font-medium">
                          {product.brand}
                        </td>

                        {/* Category */}
                        <td className="px-6 py-4">
                          <span className="capitalize px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-zinc-100 dark:bg-zinc-900 border border-border-custom text-secondary-text">
                            {product.category}
                          </span>
                        </td>

                        {/* Unit Price */}
                        <td className="px-6 py-4 font-mono text-primary font-bold">
                          KSh {product.price.toLocaleString()}
                        </td>

                        {/* Stock Level column */}
                        <td className="px-6 py-4 text-center">
                          {editingStockId === product.id ? (
                            <div className="flex items-center justify-center gap-2 max-w-[140px] mx-auto">
                              <button
                                onClick={() => setEditingStockVal(prev => Math.max(0, prev - 1))}
                                className="w-7 h-7 flex items-center justify-center border border-border-custom rounded hover:bg-zinc-100 dark:hover:bg-zinc-800 text-secondary-text hover:text-primary transition-colors cursor-pointer"
                                aria-label="Decrease stock"
                              >
                                -
                              </button>
                              <input
                                type="number"
                                min="0"
                                value={editingStockVal}
                                onChange={(e) => setEditingStockVal(Math.max(0, parseInt(e.target.value) || 0))}
                                className="w-12 text-center text-xs font-mono font-bold border border-border-custom bg-background rounded py-1 outline-none text-primary"
                              />
                              <button
                                onClick={() => setEditingStockVal(prev => prev + 1)}
                                className="w-7 h-7 flex items-center justify-center border border-border-custom rounded hover:bg-zinc-100 dark:hover:bg-zinc-800 text-secondary-text hover:text-primary transition-colors cursor-pointer"
                                aria-label="Increase stock"
                              >
                                +
                              </button>
                            </div>
                          ) : (
                            <div className="flex flex-col items-center justify-center gap-1">
                              <span className={`font-mono text-xs font-bold px-2 py-0.5 rounded-sm ${
                                product.stock > 5 
                                  ? "text-emerald-700 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-950/10" 
                                  : product.stock > 0 
                                    ? "text-amber-700 bg-amber-50 dark:text-amber-400 dark:bg-amber-950/10" 
                                    : "text-red-700 bg-red-50 dark:text-red-400 dark:bg-red-950/10"
                              }`}>
                                {product.stock} units
                              </span>
                            </div>
                          )}
                        </td>

                        {/* Colors Preview */}
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-1.5">
                            {product.colors && product.colors.length > 0 ? (
                              product.colors.map(col => (
                                <span 
                                  key={col.name} 
                                  className="w-3.5 h-3.5 rounded-full border border-black/10 dark:border-white/10"
                                  style={{ backgroundColor: col.hex }}
                                  title={col.name}
                                />
                              ))
                            ) : (
                              <span className="text-[10px] text-secondary-text font-mono">No variants</span>
                            )}
                          </div>
                        </td>

                        {/* Actions */}
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            {editingStockId === product.id ? (
                              <>
                                <button
                                  onClick={() => saveInlineStock(product.id)}
                                  className="w-7 h-7 rounded border border-emerald-600/30 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/10 flex items-center justify-center transition-colors cursor-pointer"
                                  title="Save stock"
                                >
                                  <Check size={12} />
                                </button>
                                <button
                                  onClick={() => setEditingStockId(null)}
                                  className="w-7 h-7 rounded border border-red-500/30 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/10 flex items-center justify-center transition-colors cursor-pointer"
                                  title="Cancel"
                                >
                                  <X size={12} />
                                </button>
                              </>
                            ) : (
                              <>
                                <button
                                  onClick={() => startEditingStock(product)}
                                  className="w-7 h-7 rounded border border-border-custom hover:border-primary flex items-center justify-center transition-colors text-secondary-text hover:text-primary cursor-pointer"
                                  title="Quick update stock"
                                >
                                  <Package size={14} />
                                </button>
                                <button
                                  onClick={() => handleOpenEditDrawer(product)}
                                  className="w-7 h-7 rounded border border-border-custom hover:border-primary flex items-center justify-center transition-colors text-secondary-text hover:text-primary cursor-pointer"
                                  title="Edit full catalog specs"
                                >
                                  <PencilSimple size={14} />
                                </button>
                                <button
                                  onClick={() => handleDeleteProduct(product)}
                                  className="w-7 h-7 rounded border border-border-custom hover:border-red-500 flex items-center justify-center transition-colors text-secondary-text hover:text-red-500 cursor-pointer"
                                  title="Remove product"
                                >
                                  <Trash size={14} />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>
      </main>

      {/* Slide-over Form Drawer (Add & Edit Mode) */}
      {isDrawerOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden font-sans">
          {/* Backdrop Blur */}
          <div 
            onClick={() => setIsDrawerOpen(false)}
            className="absolute inset-0 bg-black/40 backdrop-blur-xs transition-opacity" 
          />

          <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
            <div className="w-screen max-w-2xl bg-background border-l border-border-custom shadow-2xl flex flex-col h-full">
              {/* Header */}
              <div className="px-6 py-5 border-b border-border-custom flex items-center justify-between">
                <div>
                  <span className="text-[9px] font-mono tracking-widest uppercase text-secondary-text">
                    Product Specification Builder
                  </span>
                  <h2 className="text-lg font-bold text-primary mt-1">
                    {drawerMode === "add" ? "Add New Instrument" : `Edit Specs: ${formName}`}
                  </h2>
                </div>
                <button 
                  onClick={() => setIsDrawerOpen(false)}
                  className="w-8 h-8 rounded-full border border-border-custom flex items-center justify-center hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Form Content */}
              <form onSubmit={handleSubmitForm} className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">
                
                {/* Core Attributes Row */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-mono uppercase tracking-wider text-secondary-text">Brand Name</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Apple, Samsung" 
                      value={formBrand} 
                      onChange={e => setFormBrand(e.target.value)}
                      className="w-full text-xs border border-border-custom rounded-sm px-3 py-2 bg-background focus:border-primary outline-none"
                      required
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-mono uppercase tracking-wider text-secondary-text">Product Name</label>
                    <input 
                      type="text" 
                      placeholder="e.g. iPhone 15 Pro" 
                      value={formName} 
                      onChange={e => setFormName(e.target.value)}
                      className="w-full text-xs border border-border-custom rounded-sm px-3 py-2 bg-background focus:border-primary outline-none"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-mono uppercase tracking-wider text-secondary-text">Category</label>
                    <select 
                      value={formCategory} 
                      onChange={e => setFormCategory(e.target.value as any)}
                      className="w-full text-xs border border-border-custom rounded-sm px-3 py-2 bg-background focus:border-primary outline-none"
                    >
                      <option value="phones">Phones</option>
                      <option value="laptops">Laptops</option>
                    </select>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-mono uppercase tracking-wider text-secondary-text">Price (KSh)</label>
                    <input 
                      type="number" 
                      min="0"
                      value={formPrice || ""} 
                      onChange={e => setFormPrice(Math.max(0, parseInt(e.target.value) || 0))}
                      className="w-full text-xs border border-border-custom rounded-sm px-3 py-2 bg-background focus:border-primary outline-none"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-mono uppercase tracking-wider text-secondary-text">Stock Quantity</label>
                    <input 
                      type="number" 
                      min="0"
                      value={formStock || ""} 
                      onChange={e => setFormStock(Math.max(0, parseInt(e.target.value) || 0))}
                      className="w-full text-xs border border-border-custom rounded-sm px-3 py-2 bg-background focus:border-primary outline-none"
                    />
                  </div>
                </div>

                {/* Descriptions */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-mono uppercase tracking-wider text-secondary-text">Card Description (Short)</label>
                  <input 
                    type="text" 
                    placeholder="Brief 1-sentence sales pitch displayed on product card list..." 
                    value={formDescription} 
                    onChange={e => setFormDescription(e.target.value)}
                    className="w-full text-xs border border-border-custom rounded-sm px-3 py-2 bg-background focus:border-primary outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-mono uppercase tracking-wider text-secondary-text">Long Editorial Description</label>
                  <textarea 
                    placeholder="Comprehensive marketing specifications description shown in product detail page..." 
                    value={formLongDescription} 
                    onChange={e => setFormLongDescription(e.target.value)}
                    rows={4}
                    className="w-full text-xs border border-border-custom rounded-sm px-3 py-2 bg-background focus:border-primary outline-none resize-y"
                  />
                </div>

                {/* Highlights List Builder */}
                <div className="border-t border-border-custom pt-4 flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] font-mono uppercase tracking-wider text-secondary-text font-bold">Key Product Highlights</label>
                  </div>
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      placeholder="e.g. USB-C connector with USB 3 speeds" 
                      value={newHighlight} 
                      onChange={e => setNewHighlight(e.target.value)}
                      className="flex-1 text-xs border border-border-custom rounded-sm px-3 py-2 bg-background focus:border-primary outline-none"
                    />
                    <button 
                      type="button"
                      onClick={addHighlight}
                      className="w-8 h-8 rounded border border-border-custom text-primary hover:border-primary flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                  
                  {formHighlights.length > 0 && (
                    <ul className="flex flex-col gap-1.5 bg-zinc-50 dark:bg-zinc-900/50 border border-border-custom p-3 rounded-sm">
                      {formHighlights.map((hl, idx) => (
                        <li key={idx} className="flex justify-between items-center text-xs text-primary leading-tight">
                          <span>• {hl}</span>
                          <button 
                            type="button" 
                            onClick={() => removeHighlight(idx)}
                            className="text-secondary-text hover:text-red-500 cursor-pointer"
                          >
                            <TrashSimple size={12} />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* Specs List Builder */}
                <div className="border-t border-border-custom pt-4 flex flex-col gap-3">
                  <label className="text-[10px] font-mono uppercase tracking-wider text-secondary-text font-bold">Technical Specifications</label>
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      placeholder="Spec Name (e.g. Display)" 
                      value={newSpecName} 
                      onChange={e => setNewSpecName(e.target.value)}
                      className="w-1/3 text-xs border border-border-custom rounded-sm px-3 py-2 bg-background focus:border-primary outline-none"
                    />
                    <input 
                      type="text" 
                      placeholder="Value (e.g. 6.1-inch Super Retina)" 
                      value={newSpecValue} 
                      onChange={e => setNewSpecValue(e.target.value)}
                      className="flex-1 text-xs border border-border-custom rounded-sm px-3 py-2 bg-background focus:border-primary outline-none"
                    />
                    <button 
                      type="button"
                      onClick={addSpec}
                      className="w-8 h-8 rounded border border-border-custom text-primary hover:border-primary flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <Plus size={14} />
                    </button>
                  </div>

                  {formSpecs.length > 0 && (
                    <div className="grid grid-cols-2 gap-2 bg-zinc-50 dark:bg-zinc-900/50 border border-border-custom p-3 rounded-sm">
                      {formSpecs.map((spec, idx) => (
                        <div key={idx} className="flex justify-between items-center border-b border-border-custom/50 py-1.5 text-xs text-primary">
                          <div>
                            <span className="font-semibold text-secondary-text mr-2">{spec.name}:</span>
                            <span>{spec.value}</span>
                          </div>
                          <button 
                            type="button" 
                            onClick={() => removeSpec(idx)}
                            className="text-secondary-text hover:text-red-500 cursor-pointer"
                          >
                            <TrashSimple size={12} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Color Variants and Images Uploader */}
                <div className="border-t border-border-custom pt-4 flex flex-col gap-4">
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-mono uppercase tracking-wider text-secondary-text font-bold">
                      Color Variants & Image Assets
                    </label>
                    <p className="text-[10px] text-secondary-text">
                      Add different color variants. For each variant, upload multiple product images representing that color.
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      placeholder="Color Name (e.g. Space Black)" 
                      value={newColorName} 
                      onChange={e => setNewColorName(e.target.value)}
                      className="flex-1 text-xs border border-border-custom rounded-sm px-3 py-2 bg-background focus:border-primary outline-none"
                    />
                    <div className="flex items-center gap-1.5 border border-border-custom px-2 py-1 rounded bg-background">
                      <input 
                        type="color" 
                        value={newColorHex} 
                        onChange={e => setNewColorHex(e.target.value)}
                        className="w-6 h-6 border-0 bg-transparent rounded cursor-pointer"
                      />
                      <span className="text-[10px] font-mono uppercase">{newColorHex}</span>
                    </div>
                    <button 
                      type="button"
                      onClick={addColorVariant}
                      className="h-8 px-3 rounded border border-border-custom text-primary hover:border-primary flex items-center justify-center gap-1.5 transition-colors cursor-pointer text-[10px] uppercase font-bold tracking-widest"
                    >
                      <Plus size={12} />
                      Add Variant
                    </button>
                  </div>

                  {/* Colors List and associated image uploads */}
                  {formColors.length > 0 && (
                    <div className="flex flex-col gap-4">
                      {formColors.map((color, colorIdx) => (
                        <div 
                          key={colorIdx}
                          className="border border-border-custom rounded-md bg-zinc-50/50 dark:bg-zinc-900/10 p-4 flex flex-col gap-3"
                        >
                          {/* Variant header */}
                          <div className="flex items-center justify-between border-b border-border-custom pb-2">
                            <div className="flex items-center gap-2">
                              <span 
                                className="w-4 h-4 rounded-full border border-black/10 dark:border-white/10"
                                style={{ backgroundColor: color.hex }}
                              />
                              <span className="text-xs font-bold text-primary uppercase tracking-wider">{color.name}</span>
                              <span className="text-[9px] text-secondary-text font-mono">({color.hex})</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeColorVariant(colorIdx)}
                              className="text-[10px] text-secondary-text hover:text-red-500 uppercase tracking-widest font-semibold flex items-center gap-1 cursor-pointer"
                            >
                              <Trash size={12} />
                              Remove Variant
                            </button>
                          </div>

                          {/* Image List */}
                          <div className="flex flex-wrap gap-2.5">
                            {color.images.map((imgUrl, imgIdx) => (
                              <div 
                                key={imgIdx} 
                                className="relative w-18 h-18 border border-border-custom rounded overflow-hidden bg-white dark:bg-zinc-950 flex items-center justify-center group"
                              >
                                <img 
                                  src={imgUrl} 
                                  alt="variant image preview" 
                                  className="w-full h-full object-contain p-1"
                                />
                                <button
                                  type="button"
                                  onClick={() => handleRemoveImage(colorIdx, imgIdx)}
                                  className="absolute inset-0 bg-red-500/80 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer text-xs"
                                  title="Delete image"
                                >
                                  <Trash size={16} />
                                </button>
                              </div>
                            ))}

                            {/* Actions (upload file, add URL) */}
                            <div className="flex gap-2 h-18 items-center pl-2">
                              <label className="w-18 h-18 border border-dashed border-border-custom hover:border-primary hover:text-primary rounded flex flex-col items-center justify-center text-secondary-text transition-colors cursor-pointer">
                                <UploadSimple size={18} />
                                <span className="text-[8px] uppercase tracking-wider font-bold mt-1">Upload</span>
                                <input 
                                  type="file" 
                                  accept="image/*"
                                  onChange={e => handleUploadImage(colorIdx, e)}
                                  className="hidden" 
                                />
                              </label>

                              <button
                                type="button"
                                onClick={() => handleAddImageUrl(colorIdx)}
                                className="w-18 h-18 border border-dashed border-border-custom hover:border-primary hover:text-primary rounded flex flex-col items-center justify-center text-secondary-text transition-colors cursor-pointer"
                              >
                                <LinkSimple size={18} />
                                <span className="text-[8px] uppercase tracking-wider font-bold mt-1">URL Path</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

              </form>

              {/* Footer */}
              <div className="px-6 py-4 border-t border-border-custom bg-zinc-50/50 dark:bg-zinc-900/50 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsDrawerOpen(false)}
                  className="h-9 px-4 border border-border-custom hover:border-primary text-secondary-text hover:text-primary transition-all text-xs font-semibold uppercase tracking-widest rounded-sm cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSubmitForm}
                  className="h-9 px-5 bg-primary hover:bg-primary-hover text-white dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-100 text-xs font-semibold uppercase tracking-widest rounded-sm transition-all cursor-pointer shadow active:scale-98"
                >
                  Save Specs
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* Admin Toast Success message */}
      {adminToast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 px-5 py-3 rounded-sm shadow-xl text-xs font-semibold border border-zinc-800 dark:border-zinc-200 font-sans">
          {adminToast}
        </div>
      )}

      {/* Admin Footer */}
      <footer className="w-full border-t border-border-custom py-8 px-6 md:px-12 bg-zinc-200/20 dark:bg-zinc-900/20 text-secondary-text mt-12">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4 text-[10px]">
          <span>&copy; {new Date().getFullYear()} ifon Kenya. Administrative Dashboard.</span>
          <div className="flex gap-4">
            <span className="font-mono text-secondary-text">Nairobi Kilimani Depot</span>
            <span className="text-secondary-text">|</span>
            <span className="font-mono text-emerald-600 dark:text-emerald-400">Authenticated Admin Session</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

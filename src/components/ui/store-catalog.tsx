"use client";

import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Search, 
  Star, 
  ShoppingCart, 
  Eye, 
  Check, 
  Flame, 
  Sparkles, 
  Clock, 
  ShieldCheck, 
  Truck, 
  Heart, 
  Info, 
  ArrowUpDown, 
  X, 
  Trash2,
  ChevronRight,
  TrendingUp
} from "lucide-react";
import { cn } from "@/lib/utils";

// --- TYPES ---
export interface Product {
  id: string;
  name: string;
  category: "Dogs" | "Cats" | "Interactive";
  price: number;
  originalPrice?: number;
  rating: number;
  reviews: number;
  image: string;
  description: string;
  tags: string[];
  specs: { [key: string]: string };
  features: string[];
  inStock: boolean;
}

interface StoreCatalogProps {
  onAddToCart?: (product: Product) => void;
  initialCategory?: string;
}

// --- GORGEOUS DATASET ---
const PRODUCTS: Product[] = [
  {
    id: "1",
    name: "Interactive Puzzle Toy",
    category: "Dogs",
    price: 34.99,
    originalPrice: 49.99,
    rating: 4.9,
    reviews: 142,
    image: "https://images.unsplash.com/photo-1576201836106-db1758fd1c97?w=500&q=80",
    description: "Supercharge your dog's cognitive intelligence. Features multiple sliding compartments to hide treats and stimulate natural foraging instincts.",
    tags: ["Best Seller", "Mental Exercise", "Level 2 Puzzle"],
    specs: { 
      "Material": "Eco-Safe ABS Polymer", 
      "Difficulty": "Intermediate (Level 2)", 
      "Breed Suitability": "Small & Medium Breeds",
      "Dimensions": "9.8 x 9.8 x 1.2 inches"
    },
    features: [
      "Non-slip rubber base pads prevent sliding", 
      "100% BPA-free food-safe polymer construction", 
      "12 active treat pockets with slider locks", 
      "Encourages slower eating to prevent bloating"
    ],
    inStock: true
  },
  {
    id: "2",
    name: "Snuffle Foraging Mat",
    category: "Dogs",
    price: 24.99,
    originalPrice: 39.99,
    rating: 4.8,
    reviews: 96,
    image: "https://images.unsplash.com/photo-1548767797-d8c844163c4c?w=500&q=80",
    description: "Mimics the hunt for food in grass and fields. Keeps your canine active, reduces stress levels, and burns excess hyperactive energy safely indoors.",
    tags: ["Stress Relief", "Slow Feeder", "Eco-Friendly"],
    specs: { 
      "Material": "Upcycled Soft Felt", 
      "Care": "Machine Washable", 
      "Dimensions": "28 x 28 inches",
      "Weight": "420g"
    },
    features: [
      "Durable heavy-duty oxford cloth backing", 
      "Simulates realistic grass foraging scenarios", 
      "Folds easily into a compact storage pouch", 
      "Anti-skid bottom coating keeps mat anchored"
    ],
    inStock: true
  },
  {
    id: "3",
    name: "Intelligent Treat Dispenser",
    category: "Dogs",
    price: 29.99,
    originalPrice: 44.99,
    rating: 4.7,
    reviews: 118,
    image: "https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?w=500&q=80",
    description: "A self-rolling balance wheel toy that dispenses treats as it rolls. Prevents anxiety and destructive behaviors through active mental rewards.",
    tags: ["Active Play", "Auto-Balance", "Indestructible"],
    specs: { 
      "Weight": "320g", 
      "Material": "Bulletproof Polycarbonate", 
      "Power": "Gravity-Activated (No Batteries)",
      "Dispensing Rate": "Adjustable Dial"
    },
    features: [
      "Tough, bite-resistant outer shell", 
      "Double track roller movement creates unpredictable path", 
      "Adjustable treat exit size fits kibble of all sizes", 
      "Safe self-righting design stands upright automatically"
    ],
    inStock: true
  },
  {
    id: "4",
    name: "Laser Chase Auto-Ball",
    category: "Cats",
    price: 39.99,
    originalPrice: 59.99,
    rating: 4.9,
    reviews: 184,
    image: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=500&q=80",
    description: "Interactive 360-degree rotating laser ball that darts randomly across the floor. Keeps indoor cats fit, agile, and endlessly entertained.",
    tags: ["Best Seller", "USB Rechargeable", "Active Hunter"],
    specs: { 
      "Battery": "600mAh Li-Po (Rechargeable)", 
      "Run Time": "4 Hours continuous use", 
      "Laser Class": "Safe Class I (Eye-friendly)",
      "Charge Port": "USB Type-C"
    },
    features: [
      "Auto shut-off after 15 minutes to allow rest", 
      "Dual speed configuration for kittens and adult cats", 
      "Dynamic obstacle avoidance with built-in sensors", 
      "Super-silenced internal motor for stealth action"
    ],
    inStock: true
  },
  {
    id: "5",
    name: "Glow Ring Chew Toy",
    category: "Dogs",
    price: 19.99,
    originalPrice: 29.99,
    rating: 4.6,
    reviews: 73,
    image: "https://images.unsplash.com/photo-1537151608828-ea2b117b6b86?w=500&q=80",
    description: "Ultra-durable, glow-in-the-dark thermoplastic rubber chew ring. Promotes excellent dental hygiene and guarantees high-visibility night games.",
    tags: ["Chew Toy", "Glow-in-the-Dark", "Dental Care"],
    specs: { 
      "Material": "Premium Thermo-Plastic Rubber (TPR)", 
      "Luminescence": "Self-Charging (Solar/Indoor Light)", 
      "Durability": "Heavy Chew Approved",
      "Buoyancy": "Floats on water"
    },
    features: [
      "Deep texturing scrapes plaque and cleans teeth", 
      "Fluorescent solar-absorbing dye glows for hours", 
      "Floatable design is perfect for pool or beach fetch", 
      "Mild vanilla-scented flavor infusion keeps pets chewing"
    ],
    inStock: true
  },
  {
    id: "6",
    name: "Intelligent Wobble Tumbler",
    category: "Cats",
    price: 44.99,
    originalPrice: 69.99,
    rating: 4.9,
    reviews: 215,
    image: "https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=500&q=80",
    description: "AI-driven wobble tumbler that mimics prey movements, chirping sounds, and feather wiggles to satisfy innate feline hunting desires.",
    tags: ["Smart AI", "Sensory Toy", "Premium Pick"],
    specs: { 
      "Sensors": "6-Axis Motion-Activated", 
      "Sound Chip": "Realistic Cricket/Bird Chirps", 
      "Charger": "Type-C Fast Charge",
      "Play Modes": "3 Intelligent Configurations"
    },
    features: [
      "Sleep-wake intelligent loops reactivate on touch", 
      "Interchangeable high-grade feather attachments", 
      "Balanced anti-topple weighted design", 
      "Safe, low-frequency sound emissions"
    ],
    inStock: true
  },
  {
    id: "7",
    name: "Electric Escape Mouse",
    category: "Cats",
    price: 32.99,
    originalPrice: 49.99,
    rating: 4.8,
    reviews: 89,
    image: "https://images.unsplash.com/photo-1573865526739-10659fec78a5?w=500&q=80",
    description: "High-speed electric squeaking mouse toy that flees, hides, and pauses unpredictably. Features smart touch-to-start sensors.",
    tags: ["Hunting Instinct", "Smart Touch", "Flashing LED"],
    specs: { 
      "Max Speed": "1.5 meters/sec", 
      "Battery Capacity": "350mAh", 
      "Material": "Eco-Felt & Synthetic Wool",
      "Sensor Range": "10cm proximity"
    },
    features: [
      "Ultra-soft faux fur cover is claw-resistant", 
      "Red flashing LED eyes capture immediate interest", 
      "Anti-obstacle navigation wheel changes course", 
      "Simulates real high-pitched mouse squeaks"
    ],
    inStock: true
  },
  {
    id: "8",
    name: "Teething Hydro Ring",
    category: "Dogs",
    price: 22.99,
    originalPrice: 34.99,
    rating: 4.5,
    reviews: 64,
    image: "https://images.unsplash.com/photo-1568640347023-a616a30bc3bd?w=500&q=80",
    description: "Freeze-and-play water-releasing teething ring. Keeps dogs hydrated while soothing sore gums during hot outdoor action.",
    tags: ["Teething Support", "Cooling Action", "Hydration"],
    specs: { 
      "Freezing Time": "2 Hours for optimum chill", 
      "Material": "FDA Food-Grade Silicone", 
      "Diameter": "6.5 inches",
      "Safety": "Dishwasher Safe"
    },
    features: [
      "Gradual hydration release as pet chews", 
      "Numbing textured bumps soothe inflamed gums", 
      "Extra-tough structure resists puncture", 
      "100% non-toxic, lead-free and phthalate-free"
    ],
    inStock: true
  }
];

export default function StoreCatalog({ onAddToCart, initialCategory = "All" }: StoreCatalogProps) {
  // --- STATES ---
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [sortBy, setSortBy] = useState("rating");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  
  // Simulated Cart for high-fidelity interactive catalog demo
  const [cart, setCart] = useState<{ product: Product; quantity: number }[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);
  
  // Interactive Tab in the Detail Modal
  const [modalTab, setModalTab] = useState<"overview" | "specs" | "shipping">("overview");

  // Dropshipping Urgency Ticking Timer State
  const [hours, setHours] = useState(2);
  const [minutes, setMinutes] = useState(42);
  const [seconds, setSeconds] = useState(15);

  // --- TIMER EFFECT ---
  useEffect(() => {
    const timer = setInterval(() => {
      if (seconds > 0) {
        setSeconds(seconds - 1);
      } else if (minutes > 0) {
        setMinutes(minutes - 1);
        setSeconds(59);
      } else if (hours > 0) {
        setHours(hours - 1);
        setMinutes(59);
        setSeconds(59);
      } else {
        // Reset to trigger continuous urgency loop
        setHours(2);
        setMinutes(59);
        setSeconds(59);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [seconds, minutes, hours]);

  // --- AUTO-FADE TOAST ---
  useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => setToastMessage(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toastMessage]);

  // --- FILTER & SORT LOGIC ---
  const filteredProducts = useMemo(() => {
    return PRODUCTS.filter((product) => {
      // Category Match
      const matchesCategory =
        selectedCategory === "All" ||
        product.category === selectedCategory ||
        (selectedCategory === "Interactive" && product.tags.includes("Smart AI") || product.tags.includes("Mental Exercise") || product.tags.includes("Active Play") || product.tags.includes("USB Rechargeable"));
      
      // Search Match
      const matchesSearch =
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));

      return matchesCategory && matchesSearch;
    }).sort((a, b) => {
      if (sortBy === "price-low") return a.price - b.price;
      if (sortBy === "price-high") return b.price - a.price;
      return b.rating - a.rating; // default: Rating (highest first)
    });
  }, [selectedCategory, searchQuery, sortBy]);

  // --- HANDLERS ---
  const handleAddToCart = (product: Product) => {
    // Call props callback
    if (onAddToCart) {
      onAddToCart(product);
    }

    // Update internal cart state
    setCart((prevCart) => {
      const exists = prevCart.find((item) => item.product.id === product.id);
      if (exists) {
        return prevCart.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prevCart, { product, quantity: 1 }];
    });

    setToastMessage(`🛒 Added ${product.name} to cart!`);
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const updateCartQty = (productId: string, qty: number) => {
    if (qty <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.product.id === productId ? { ...item, quantity: qty } : item
      )
    );
  };

  const toggleFavorite = (productId: string) => {
    setFavorites((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  const totalCartItems = useMemo(() => {
    return cart.reduce((total, item) => total + item.quantity, 0);
  }, [cart]);

  const totalCartPrice = useMemo(() => {
    return cart.reduce((total, item) => total + item.product.price * item.quantity, 0);
  }, [cart]);

  return (
    <div className="relative min-h-screen bg-zinc-950 text-white font-sans overflow-hidden px-4 py-12 md:px-8 max-w-7xl mx-auto selection:bg-yellow-500 selection:text-zinc-950">
      
      {/* 
        LIQUID GLASS BG GLOWS
      */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-emerald-500/10 blur-[128px] pointer-events-none" />
      <div className="absolute bottom-1/3 right-1/4 w-[500px] h-[500px] rounded-full bg-violet-600/10 blur-[160px] pointer-events-none" />
      <div className="absolute top-10 right-10 w-80 h-80 rounded-full bg-amber-500/5 blur-[96px] pointer-events-none" />

      {/* --- HEADER --- */}
      <header className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12 border-b border-white/5 pb-8">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/10 bg-white/5 backdrop-blur-md text-[11px] font-semibold tracking-wider text-emerald-400 mb-3 shadow-inner">
            <Sparkles className="w-3 h-3 text-emerald-400 animate-pulse" />
            ELITE PET PLAY SOLUTIONS
          </div>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight bg-gradient-to-r from-white via-white to-zinc-400 bg-clip-text text-transparent">
            Premium Toy Catalog
          </h1>
          <p className="text-zinc-400 text-sm md:text-base mt-2 max-w-xl leading-relaxed">
            Enhance your pet&apos;s physical and cognitive vitality with state-of-the-art interactive designs. Sourced globally, engineered for absolute joy and safety.
          </p>
        </div>

        {/* Demo Floating Cart Control */}
        <div className="flex gap-3 self-stretch md:self-auto justify-end">
          <button 
            onClick={() => setIsCartOpen(!isCartOpen)}
            className={cn(
              "relative flex items-center gap-2.5 px-5 py-3 rounded-full border transition-all duration-300 backdrop-blur-xl shadow-lg cursor-pointer",
              totalCartItems > 0 
                ? "border-emerald-500/30 bg-emerald-950/20 text-emerald-300 hover:bg-emerald-950/40 hover:border-emerald-500/50" 
                : "border-white/10 bg-white/5 text-zinc-300 hover:bg-white/10"
            )}
          >
            <ShoppingCart className={cn("w-4 h-4", totalCartItems > 0 && "animate-bounce")} />
            <span className="text-xs font-semibold uppercase tracking-wider">Demo Cart</span>
            
            <AnimatePresence>
              {totalCartItems > 0 && (
                <motion.span 
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  className="absolute -top-2 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-[10px] font-bold text-zinc-950 shadow-md ring-2 ring-zinc-950"
                >
                  {totalCartItems}
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
      </header>

      {/* --- FILTERS & SEARCH ROW --- */}
      <section className="relative z-10 mb-10 p-5 rounded-3xl border border-white/5 bg-white/[0.02] backdrop-blur-xl shadow-2xl flex flex-col lg:flex-row gap-4 items-center justify-between">
        
        {/* Search input with glowing ring on focus */}
        <div className="relative w-full lg:w-96 group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 transition-colors group-focus-within:text-emerald-400" />
          <input
            type="text"
            placeholder="Search premium toys, materials, features..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-4 py-3 bg-zinc-950/50 border border-white/10 rounded-2xl text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500/50 focus:ring-2 focus:ring-emerald-500/20 transition-all duration-300 backdrop-blur-md"
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full flex items-center justify-center bg-white/5 text-zinc-400 hover:text-white hover:bg-white/10 cursor-pointer"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>

        {/* Category filters */}
        <div className="flex flex-wrap gap-2 w-full lg:w-auto justify-start lg:justify-center">
          {["All", "Dogs", "Cats", "Interactive"].map((category) => {
            const isActive = selectedCategory === category;
            return (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={cn(
                  "relative px-4.5 py-2.5 rounded-xl text-xs font-semibold tracking-wider uppercase transition-all duration-300 cursor-pointer",
                  isActive
                    ? "bg-white text-zinc-950 shadow-[0_0_15px_rgba(255,255,255,0.15)] font-bold scale-[1.03]"
                    : "bg-white/5 text-zinc-400 hover:bg-white/10 hover:text-white border border-white/5 hover:border-white/10"
                )}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Sorting Dropdown */}
        <div className="flex items-center gap-2.5 w-full lg:w-auto justify-between lg:justify-end border-t border-white/5 lg:border-t-0 pt-4 lg:pt-0">
          <span className="text-xs text-zinc-500 uppercase tracking-widest font-medium flex items-center gap-1.5">
            <ArrowUpDown className="w-3.5 h-3.5" /> Sort By
          </span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-zinc-950 border border-white/10 rounded-xl px-4 py-2 text-xs font-medium text-zinc-300 focus:outline-none focus:border-emerald-500/50 hover:bg-zinc-900 transition-all cursor-pointer min-w-[160px]"
          >
            <option value="rating">🏆 Customer Rating</option>
            <option value="price-low">💸 Price: Low to High</option>
            <option value="price-high">💎 Price: High to Low</option>
          </select>
        </div>

      </section>

      {/* --- PRODUCTS GRID --- */}
      <main className="relative z-10">
        <AnimatePresence mode="popLayout">
          {filteredProducts.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="text-center py-24 rounded-3xl border border-white/5 bg-white/[0.01] backdrop-blur-md"
            >
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white/5 mb-4 text-zinc-500">
                <Info className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-semibold text-white">No products match your criteria</h3>
              <p className="text-zinc-500 text-sm mt-1 max-w-sm mx-auto">
                Try searching for other terms or selecting a different category.
              </p>
              <button 
                onClick={() => { setSearchQuery(""); setSelectedCategory("All"); }}
                className="mt-6 px-5 py-2.5 bg-white text-zinc-950 text-xs font-bold uppercase rounded-xl tracking-wider hover:bg-zinc-200 transition-all cursor-pointer"
              >
                Clear All Filters
              </button>
            </motion.div>
          ) : (
            <motion.div 
              layout
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
            >
              {filteredProducts.map((product) => {
                const discount = product.originalPrice 
                  ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) 
                  : null;
                const isFavorite = favorites.includes(product.id);

                return (
                  <motion.div
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.3 }}
                    key={product.id}
                    className="group relative flex flex-col rounded-3xl border border-white/10 bg-white/[0.02] hover:bg-white/[0.04] backdrop-blur-xl shadow-lg transition-all duration-300 overflow-hidden"
                  >
                    
                    {/* Subtle Glowing Halo on Hover */}
                    <div className="absolute inset-0 bg-gradient-to-tr from-emerald-500/0 via-white/[0.02] to-emerald-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

                    {/* Image Box */}
                    <div className="relative overflow-hidden aspect-[4/3] bg-zinc-900 border-b border-white/5">
                      
                      {/* Sale Tag */}
                      {discount && (
                        <div className="absolute top-4 left-4 z-10 flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-500 text-zinc-950 text-[10px] font-extrabold uppercase tracking-widest shadow-md">
                          <Flame className="w-3 h-3 fill-current" />
                          Save {discount}%
                        </div>
                      )}

                      {/* Favorite Button */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleFavorite(product.id);
                        }}
                        className="absolute top-4 right-4 z-10 h-8 w-8 rounded-full flex items-center justify-center border border-white/10 bg-zinc-950/80 backdrop-blur-sm text-zinc-400 hover:text-rose-500 hover:border-rose-500/30 transition-all cursor-pointer shadow-sm"
                      >
                        <Heart className={cn("w-4 h-4 transition-transform duration-300", isFavorite ? "fill-rose-500 text-rose-500 scale-110" : "group-hover:scale-105")} />
                      </button>

                      {/* Product Image */}
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                        loading="lazy"
                      />

                      {/* Glass Shine Hover Overlay */}
                      <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out pointer-events-none" />

                      {/* Quick View Button overlay on Image */}
                      <div className="absolute inset-0 bg-black/40 backdrop-blur-xs opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3">
                        <button
                          onClick={() => setSelectedProduct(product)}
                          className="px-4 py-2.5 bg-white text-zinc-950 text-xs font-bold uppercase rounded-full tracking-wider hover:bg-zinc-200 transition-all flex items-center gap-1.5 shadow-lg cursor-pointer transform translate-y-2 group-hover:translate-y-0 transition-transform duration-300"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Quick View
                        </button>
                      </div>

                    </div>

                    {/* Meta info & content */}
                    <div className="p-5 flex flex-col flex-1">
                      
                      {/* Category and Rating line */}
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-[10px] text-emerald-400 uppercase tracking-widest font-extrabold">
                          {product.category}
                        </span>
                        
                        <div className="flex items-center gap-1 text-[11px] font-bold text-amber-400">
                          <Star className="w-3.5 h-3.5 fill-current" />
                          {product.rating}
                          <span className="text-zinc-500 font-medium">({product.reviews})</span>
                        </div>
                      </div>

                      {/* Name */}
                      <h3 
                        onClick={() => setSelectedProduct(product)}
                        className="text-base font-bold text-white mb-2 tracking-tight group-hover:text-emerald-300 transition-colors cursor-pointer line-clamp-1"
                      >
                        {product.name}
                      </h3>

                      {/* Description */}
                      <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed mb-4">
                        {product.description}
                      </p>

                      {/* Specs pills */}
                      <div className="flex flex-wrap gap-1.5 mb-5 mt-auto">
                        {product.tags.slice(0, 2).map((tag, idx) => (
                          <span key={idx} className="text-[9px] px-2 py-0.5 rounded-md border border-white/5 bg-white/5 text-zinc-300 uppercase tracking-wider">
                            {tag}
                          </span>
                        ))}
                      </div>

                      {/* Bottom Pricing & Actions */}
                      <div className="flex items-center justify-between pt-3 border-t border-white/5">
                        
                        <div className="flex flex-col">
                          <span className="text-lg font-black text-white">
                            ${product.price}
                          </span>
                          {product.originalPrice && (
                            <span className="text-xs text-zinc-500 line-through font-medium">
                              ${product.originalPrice}
                            </span>
                          )}
                        </div>

                        <button
                          onClick={() => handleAddToCart(product)}
                          className="px-4 py-2.5 rounded-xl border border-white/10 bg-white/5 text-xs font-bold uppercase tracking-wider text-white hover:bg-emerald-500 hover:text-zinc-950 hover:border-emerald-400 transition-all duration-300 shadow-md group/btn cursor-pointer"
                        >
                          <span className="flex items-center gap-1.5">
                            Add To Cart
                            <ShoppingCart className="w-3.5 h-3.5 opacity-60 group-hover/btn:opacity-100 transition-opacity" />
                          </span>
                        </button>

                      </div>

                    </div>

                  </motion.div>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* --- QUICK VIEW PREMIUM MODAL --- */}
      <AnimatePresence>
        {selectedProduct && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
            
            {/* Dark glass backdrop blur layer */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedProduct(null)}
              className="fixed inset-0 bg-black/80 backdrop-blur-md"
            />

            {/* Modal Body Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ type: "spring", damping: 25, stiffness: 350 }}
              className="relative z-10 w-full max-w-4xl rounded-3xl border border-white/15 bg-zinc-950 p-6 md:p-8 backdrop-blur-2xl shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12 gap-8 my-auto"
            >
              
              {/* Animated Glow in the Modal */}
              <div className="absolute top-0 right-0 -mr-24 -mt-24 h-72 w-72 rounded-full bg-emerald-500/10 blur-[96px] pointer-events-none" />

              {/* Close Button */}
              <button
                onClick={() => setSelectedProduct(null)}
                className="absolute top-4 right-4 h-9 w-9 rounded-full flex items-center justify-center border border-white/10 bg-zinc-900 text-zinc-400 hover:text-white hover:bg-zinc-800 transition-all cursor-pointer shadow-lg z-20"
              >
                <X className="w-4 h-4" />
              </button>

              {/* LEFT COLUMN: Large Image and Trust Badges */}
              <div className="md:col-span-6 flex flex-col">
                
                <div className="relative rounded-2xl overflow-hidden aspect-[4/3] bg-zinc-900 border border-white/5 shadow-inner">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={selectedProduct.image}
                    alt={selectedProduct.name}
                    className="w-full h-full object-cover"
                  />
                  
                  {/* Category Pill floating */}
                  <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-zinc-950/80 border border-white/10 backdrop-blur-md text-[10px] font-extrabold uppercase tracking-widest text-emerald-400">
                    {selectedProduct.category}
                  </span>
                </div>

                {/* Simulated trust badges */}
                <div className="grid grid-cols-3 gap-2.5 mt-5">
                  <div className="flex flex-col items-center justify-center p-3 rounded-xl border border-white/5 bg-white/[0.01] text-center">
                    <Truck className="w-5 h-5 text-emerald-400 mb-1" />
                    <span className="text-[9px] font-bold text-white uppercase tracking-wider">Free Shipping</span>
                    <span className="text-[8px] text-zinc-500 mt-0.5">Orders &gt; $50</span>
                  </div>
                  <div className="flex flex-col items-center justify-center p-3 rounded-xl border border-white/5 bg-white/[0.01] text-center">
                    <ShieldCheck className="w-5 h-5 text-emerald-400 mb-1" />
                    <span className="text-[9px] font-bold text-white uppercase tracking-wider">Safe Materials</span>
                    <span className="text-[8px] text-zinc-500 mt-0.5">100% Non-Toxic</span>
                  </div>
                  <div className="flex flex-col items-center justify-center p-3 rounded-xl border border-white/5 bg-white/[0.01] text-center">
                    <Clock className="w-5 h-5 text-emerald-400 mb-1" />
                    <span className="text-[9px] font-bold text-white uppercase tracking-wider">Warranty</span>
                    <span className="text-[8px] text-zinc-500 mt-0.5">30-Day Money-Back</span>
                  </div>
                </div>

              </div>

              {/* RIGHT COLUMN: Buying Details */}
              <div className="md:col-span-6 flex flex-col justify-between">
                
                <div>
                  
                  {/* Rating line */}
                  <div className="flex items-center gap-1.5 text-xs text-amber-400 font-semibold mb-2">
                    <Star className="w-4 h-4 fill-current" />
                    <span>{selectedProduct.rating} out of 5</span>
                    <span className="text-zinc-500 font-medium">({selectedProduct.reviews} reviews)</span>
                  </div>

                  {/* Title */}
                  <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white mb-2 leading-tight">
                    {selectedProduct.name}
                  </h2>

                  {/* Pricing / Discount Line */}
                  <div className="flex items-baseline gap-3 mb-5">
                    <span className="text-2xl font-black text-white">
                      ${selectedProduct.price}
                    </span>
                    {selectedProduct.originalPrice && (
                      <>
                        <span className="text-base text-zinc-500 line-through">
                          ${selectedProduct.originalPrice}
                        </span>
                        <span className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-400 px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20">
                          Save ${Math.round(selectedProduct.originalPrice - selectedProduct.price)}
                        </span>
                      </>
                    )}
                  </div>

                  {/* Urgency Dropship Widget */}
                  <div className="mb-6 p-3.5 rounded-2xl border border-rose-500/20 bg-rose-950/10 flex items-center gap-3">
                    <div className="h-2 w-2 rounded-full bg-rose-500 animate-ping shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-[11px] font-bold text-rose-300 uppercase tracking-wider">
                        🔥 High Demand: Selling Fast!
                      </p>
                      <p className="text-[10px] text-zinc-400 mt-0.5">
                        Order in the next <span className="text-white font-bold">{hours}h {minutes}m {seconds}s</span> for dispatch within 24 hours.
                      </p>
                    </div>
                  </div>

                  {/* Tabs Selector */}
                  <div className="flex border-b border-white/5 mb-4 gap-4">
                    {["overview", "specs", "shipping"].map((tab) => (
                      <button
                        key={tab}
                        onClick={() => setModalTab(tab as typeof modalTab)}
                        className={cn(
                          "pb-2 text-[11px] font-bold uppercase tracking-wider transition-all border-b-2 cursor-pointer",
                          modalTab === tab 
                            ? "border-emerald-400 text-white" 
                            : "border-transparent text-zinc-500 hover:text-zinc-300"
                        )}
                      >
                        {tab}
                      </button>
                    ))}
                  </div>

                  {/* Tabs Content */}
                  <div className="min-h-[140px] max-h-[180px] overflow-y-auto pr-2 text-zinc-300 text-xs leading-relaxed">
                    
                    {modalTab === "overview" && (
                      <div className="space-y-3">
                        <p>{selectedProduct.description}</p>
                        <div className="space-y-1.5 pt-1">
                          {selectedProduct.features.map((feat, idx) => (
                            <div key={idx} className="flex items-start gap-2">
                              <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                              <span>{feat}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {modalTab === "specs" && (
                      <table className="w-full border-collapse">
                        <tbody>
                          {Object.entries(selectedProduct.specs).map(([key, val], idx) => (
                            <tr key={idx} className="border-b border-white/5 last:border-b-0">
                              <td className="py-2 text-zinc-500 font-bold uppercase tracking-wider text-[10px] w-1/3">{key}</td>
                              <td className="py-2 text-white font-medium">{val}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}

                    {modalTab === "shipping" && (
                      <div className="space-y-3 text-[11px]">
                        <div className="flex gap-2">
                          <Truck className="w-4 h-4 text-emerald-400 shrink-0" />
                          <div>
                            <span className="font-bold text-white block">✈️ Express Tracked Shipping</span>
                            <span className="text-zinc-400">Free worldwide delivery on orders over $50. Estimated delivery time: 7-12 business days with fully tracked courier services.</span>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                          <div>
                            <span className="font-bold text-white block">🔒 Safe & Secure Checkouts</span>
                            <span className="text-zinc-400">Your details are protected using industry-standard SSL encryption. We accept all major credit cards and digital wallets.</span>
                          </div>
                        </div>
                      </div>
                    )}

                  </div>

                </div>

                {/* Add to Cart button inside modal */}
                <div className="mt-6 pt-4 border-t border-white/5 flex gap-3">
                  <button
                    onClick={() => handleAddToCart(selectedProduct)}
                    className="flex-1 py-3 bg-emerald-500 text-zinc-950 text-xs font-black uppercase tracking-widest rounded-xl hover:bg-emerald-400 transition-all shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:scale-[1.01] cursor-pointer flex items-center justify-center gap-2"
                  >
                    <ShoppingCart className="w-4 h-4" />
                    Add To Cart - ${(selectedProduct.price).toFixed(2)}
                  </button>
                  <button
                    onClick={() => {
                      toggleFavorite(selectedProduct.id);
                    }}
                    className={cn(
                      "px-4.5 rounded-xl border transition-all cursor-pointer flex items-center justify-center",
                      favorites.includes(selectedProduct.id) 
                        ? "border-rose-500/30 bg-rose-950/15 text-rose-500 hover:bg-rose-950/30"
                        : "border-white/10 text-zinc-400 hover:text-white hover:bg-white/5"
                    )}
                  >
                    <Heart className="w-4 h-4" />
                  </button>
                </div>

              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* --- TOAST NOTIFICATION --- */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="fixed bottom-6 right-6 z-50 flex items-center gap-3.5 px-6 py-4.5 rounded-2xl border border-emerald-500/30 bg-zinc-950/90 text-emerald-300 backdrop-blur-md shadow-2xl"
          >
            <div className="h-7 w-7 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-400">
              <Check className="w-4 h-4" />
            </div>
            <div className="flex-1">
              <span className="text-xs font-extrabold uppercase tracking-widest text-white block">Success</span>
              <span className="text-xs text-zinc-300 font-medium">{toastMessage}</span>
            </div>
            <button 
              onClick={() => setToastMessage(null)}
              className="text-zinc-500 hover:text-white cursor-pointer ml-3"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- DEMO CART DRAWER --- */}
      <AnimatePresence>
        {isCartOpen && (
          <div className="fixed inset-0 z-50 flex justify-end">
            
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCartOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            />

            {/* Cart Body */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "tween", duration: 0.35 }}
              className="relative z-10 w-full max-w-md h-full bg-zinc-950 border-l border-white/10 p-6 backdrop-blur-2xl flex flex-col justify-between shadow-2xl"
            >
              
              {/* Header */}
              <div className="flex justify-between items-center pb-4 border-b border-white/5 mb-5">
                <div className="flex items-center gap-2">
                  <ShoppingCart className="w-5 h-5 text-emerald-400" />
                  <h3 className="text-lg font-extrabold tracking-tight text-white">Your Demo Cart</h3>
                  <span className="px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-[10px] font-bold text-zinc-400">
                    {totalCartItems} items
                  </span>
                </div>
                <button
                  onClick={() => setIsCartOpen(false)}
                  className="h-8 w-8 rounded-full flex items-center justify-center text-zinc-500 hover:text-white hover:bg-white/5 cursor-pointer transition-all"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Items List */}
              <div className="flex-1 overflow-y-auto space-y-4 pr-1">
                {cart.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center p-8">
                    <div className="h-14 w-14 rounded-full bg-white/5 flex items-center justify-center text-zinc-600 mb-4 border border-white/5">
                      <ShoppingCart className="w-6 h-6" />
                    </div>
                    <h4 className="text-sm font-bold text-white uppercase tracking-wider">Your cart is empty</h4>
                    <p className="text-zinc-500 text-xs mt-1 max-w-[200px]">
                      Explore the catalog and add premium interactive toys.
                    </p>
                  </div>
                ) : (
                  cart.map((item) => (
                    <div 
                      key={item.product.id}
                      className="p-3 rounded-2xl border border-white/5 bg-white/[0.01] flex gap-3.5 items-center group relative overflow-hidden"
                    >
                      {/* item thumbnail */}
                      <div className="relative h-14 w-14 rounded-xl overflow-hidden bg-zinc-900 border border-white/5 shrink-0">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img 
                          src={item.product.image} 
                          alt={item.product.name} 
                          className="w-full h-full object-cover"
                        />
                      </div>

                      {/* item text */}
                      <div className="flex-1 min-w-0">
                        <span className="text-[8px] font-extrabold text-emerald-400 uppercase tracking-widest block">
                          {item.product.category}
                        </span>
                        <h4 className="text-xs font-bold text-white truncate pr-6 group-hover:text-emerald-300 transition-colors">
                          {item.product.name}
                        </h4>
                        
                        <div className="flex justify-between items-center mt-2.5">
                          {/* Qty selectors */}
                          <div className="flex items-center rounded-lg border border-white/10 bg-zinc-950/50 p-1 size-fit gap-1">
                            <button
                              onClick={() => updateCartQty(item.product.id, item.quantity - 1)}
                              className="w-4 h-4 rounded text-zinc-500 hover:text-white hover:bg-white/5 text-[10px] font-extrabold cursor-pointer flex items-center justify-center select-none"
                            >
                              -
                            </button>
                            <span className="text-[10px] text-white font-bold w-4 text-center">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateCartQty(item.product.id, item.quantity + 1)}
                              className="w-4 h-4 rounded text-zinc-500 hover:text-white hover:bg-white/5 text-[10px] font-extrabold cursor-pointer flex items-center justify-center select-none"
                            >
                              +
                            </button>
                          </div>

                          <span className="text-xs font-black text-white">
                            ${(item.product.price * item.quantity).toFixed(2)}
                          </span>
                        </div>
                      </div>

                      {/* delete button */}
                      <button
                        onClick={() => removeFromCart(item.product.id)}
                        className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 text-zinc-600 hover:text-rose-400 transition-opacity cursor-pointer p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>

                    </div>
                  ))
                )}
              </div>

              {/* Checkout / Summary */}
              {cart.length > 0 && (
                <div className="mt-6 pt-5 border-t border-white/5 space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-zinc-500 font-medium">Subtotal</span>
                      <span className="text-zinc-300 font-semibold">${totalCartPrice.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-zinc-500 font-medium">Shipping</span>
                      <span className="text-emerald-400 font-bold uppercase tracking-wider text-[10px]">
                        {totalCartPrice >= 50 ? "FREE EXPRESS" : "$4.99"}
                      </span>
                    </div>
                    
                    {totalCartPrice < 50 && (
                      <div className="p-2.5 rounded-xl bg-amber-500/5 border border-amber-500/10 flex items-center gap-2 text-[10px] text-amber-400">
                        <TrendingUp className="w-3.5 h-3.5" />
                        <span>Add <span className="font-bold">${(50 - totalCartPrice).toFixed(2)}</span> more to qualify for <b>FREE EXPRESS SHIPPING</b>!</span>
                      </div>
                    )}

                    <div className="h-px bg-white/5 my-2" />
                    <div className="flex justify-between text-sm">
                      <span className="text-white font-bold uppercase tracking-wider text-xs">Total Est.</span>
                      <span className="text-white font-black text-base">
                        ${(totalCartPrice >= 50 ? totalCartPrice : totalCartPrice + 4.99).toFixed(2)}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setToastMessage("🚀 Processing checkout (this is a premium catalog demo!)");
                      setCart([]);
                      setIsCartOpen(false);
                    }}
                    className="w-full py-3 bg-emerald-500 text-zinc-950 text-xs font-black uppercase tracking-widest rounded-xl hover:bg-emerald-400 transition-all shadow-[0_0_20px_rgba(16,185,129,0.2)] cursor-pointer flex items-center justify-center gap-2"
                  >
                    Proceed To Checkout
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                  
                  <button
                    onClick={() => setCart([])}
                    className="w-full py-2 bg-transparent text-zinc-500 hover:text-zinc-300 text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer"
                  >
                    Clear All Items
                  </button>
                </div>
              )}

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}

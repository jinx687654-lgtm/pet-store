"use client";

import React, { useState } from "react";
import HeroSection from "@/components/ui/glassmorphism-trust-hero";
import StoreCartCheckout, { CartItem } from "@/components/ui/store-cart-checkout";
import { ShoppingBag, Plus, Sparkles, Check, Heart } from "lucide-react";

// Mock products representing premium pet goodies
const PREMIUM_PET_PRODUCTS = [
  {
    id: "prod-1",
    name: "Wild Salmon Organic Kibble",
    price: 34.99,
    description: "Grain-free, omega-rich daily formula.",
    image: "https://images.unsplash.com/photo-1589924691995-400dc9ecc119?w=300&q=80",
    badge: "Bestseller"
  },
  {
    id: "prod-2",
    name: "Orthopedic Memory Foam Nest",
    price: 59.99,
    description: "Premium spine support with cooling gel.",
    image: "https://images.unsplash.com/photo-1541599540903-216a46ca1df0?w=300&q=80",
    badge: "Luxury Comfort"
  },
  {
    id: "prod-3",
    name: "Smart Laser Trajectory Mouse",
    price: 24.99,
    description: "Automatic schedules to keep pets active.",
    image: "https://images.unsplash.com/photo-1548767797-d8c844163c4c?w=300&q=80",
    badge: "Tech Toy"
  }
];

export default function HeroDemo() {
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState<CartItem[]>([
    {
      id: "prod-1",
      name: "Wild Salmon Organic Kibble",
      price: 34.99,
      quantity: 1,
      image: "https://images.unsplash.com/photo-1589924691995-400dc9ecc119?w=300&q=80",
      description: "Grain-free, omega-rich daily formula."
    }
  ]);
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  // Cart quantity controls
  const handleUpdateQuantity = (id: string, delta: number) => {
    setCartItems((prevItems) =>
      prevItems
        .map((item) =>
          item.id === id ? { ...item, quantity: Math.max(1, item.quantity + delta) } : item
        )
    );
  };

  const handleRemoveItem = (id: string) => {
    setCartItems((prevItems) => prevItems.filter((item) => item.id !== id));
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  // Add item to cart
  const handleAddToCart = (product: typeof PREMIUM_PET_PRODUCTS[0]) => {
    // Add audio feedback if browser allows
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContext) {
        const ctx = new AudioContext();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.frequency.setValueAtTime(800, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.1);
        gain.gain.setValueAtTime(0.01, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.1);
        osc.start();
        osc.stop(ctx.currentTime + 0.1);
      }
    } catch (e) {}

    setCartItems((prevItems) => {
      const existing = prevItems.find((item) => item.id === product.id);
      if (existing) {
        return prevItems.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      } else {
        return [
          ...prevItems,
          {
            id: product.id,
            name: product.name,
            price: product.price,
            quantity: 1,
            image: product.image,
            description: product.description
          }
        ];
      }
    });

    // Add confirmation check indicator
    setJustAddedId(product.id);
    setTimeout(() => setJustAddedId(null), 1500);
  };

  const totalCartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <div className="w-full h-screen overflow-y-auto bg-zinc-950 text-white font-sans relative">
      {/* FLOATING ACTION HEADER */}
      <header className="fixed top-0 left-0 right-0 z-40 bg-zinc-950/40 backdrop-blur-md border-b border-white/5 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-amber-500 to-orange-500 flex items-center justify-center font-bold text-zinc-950">
            🐾
          </div>
          <span className="font-semibold tracking-wider uppercase text-xs text-white">
            Pet Luxe Store
          </span>
        </div>

        {/* CART FLOATER BUTTON */}
        <button
          onClick={() => setIsCartOpen(true)}
          className="relative p-2.5 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 hover:border-white/20 transition-all active:scale-95 flex items-center gap-2 group cursor-pointer"
        >
          <ShoppingBag className="w-4 h-4 text-amber-400 group-hover:scale-110 transition-transform" />
          <span className="text-xs font-semibold hidden sm:inline">View Cart</span>
          {totalCartCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 bg-gradient-to-r from-amber-500 to-orange-500 text-zinc-950 text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center border border-zinc-950 shadow-lg">
              {totalCartCount}
            </span>
          )}
        </button>
      </header>

      {/* BACKGROUND HERO WITH GLASS EFFECTS */}
      <div className="relative pt-16">
        <HeroSection />
      </div>

      {/* STOREFRONT COLLECTION */}
      <section className="relative max-w-7xl mx-auto px-6 pb-24 z-10 -mt-8 sm:-mt-16">
        <div className="text-center sm:text-left mb-12 space-y-2">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-amber-400">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Summer Organic Selections</span>
          </div>
          <h2 className="text-3xl font-bold tracking-tight">Luxury Comfort & Health</h2>
          <p className="text-sm text-zinc-400 max-w-md">
            Gourmet raw food and smart orthopedic tools crafted specifically for your pet's premium lifespan.
          </p>
        </div>

        {/* PRODUCTS GRID */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {PREMIUM_PET_PRODUCTS.map((prod) => (
            <div
              key={prod.id}
              className="relative group rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl hover:border-white/20 transition-all flex flex-col justify-between overflow-hidden"
            >
              {/* Product Card Glow */}
              <div className="absolute top-0 right-0 -mr-12 -mt-12 w-32 h-32 bg-amber-500/5 rounded-full blur-2xl pointer-events-none group-hover:bg-amber-500/10 transition-colors" />

              <div className="space-y-4">
                {/* Image Container with Badge */}
                <div className="relative rounded-2xl overflow-hidden aspect-[4/3] bg-zinc-900 border border-white/5">
                  <img
                    src={prod.image}
                    alt={prod.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute top-3 left-3 bg-zinc-950/80 backdrop-blur-md border border-white/10 text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full text-amber-400">
                    {prod.badge}
                  </span>
                </div>

                {/* Title & Desc */}
                <div className="space-y-1">
                  <div className="flex justify-between items-start gap-2">
                    <h3 className="font-semibold text-base text-zinc-100 group-hover:text-white transition-colors">
                      {prod.name}
                    </h3>
                    <button className="text-zinc-500 hover:text-red-400 transition-colors shrink-0">
                      <Heart className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    {prod.description}
                  </p>
                </div>
              </div>

              {/* Price & Cart Trigger */}
              <div className="flex items-center justify-between pt-6 mt-4 border-t border-white/5">
                <span className="text-lg font-bold bg-gradient-to-r from-amber-400 to-orange-400 bg-clip-text text-transparent">
                  ${prod.price.toFixed(2)}
                </span>

                <button
                  onClick={() => handleAddToCart(prod)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-white text-zinc-950 hover:bg-zinc-200 transition-all flex items-center gap-1.5 active:scale-95 cursor-pointer shadow-[0_0_15px_rgba(255,255,255,0.1)]"
                >
                  {justAddedId === prod.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Added!</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-3.5 h-3.5 text-zinc-950" />
                      <span>Add to Cart</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* DYNAMIC CART & SECURE CHECKOUT SLIDE-OVER */}
      <StoreCartCheckout
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
      />
    </div>
  );
}

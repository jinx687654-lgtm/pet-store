"use client";

import React, { useState, useRef } from "react";
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import { 
  ShoppingBag, 
  Sparkles, 
  Heart, 
  Crown, 
  ShieldCheck, 
  Truck, 
  Gift, 
  CheckCircle,
  Menu,
  X,
  Star
} from "lucide-react";
import HeroSection from "@/components/ui/glassmorphism-trust-hero";
import StoreCatalog, { Product } from "@/components/ui/store-catalog";
import StoreCartCheckout, { CartItem } from "@/components/ui/store-cart-checkout";
import InteractivePlayground from "@/components/ui/interactive-playground";
import ChatBot from "@/components/ui/chat-bot";

export default function Home() {
  // Cart & Checkout State
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Parallax Scroll Tracking
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollY } = useScroll();

  // Scroll mapping for background elements (parallax speed variations)
  const bgSphereY1 = useTransform(scrollY, [0, 2000], [0, -300]);
  const bgSphereY2 = useTransform(scrollY, [0, 2000], [0, 200]);
  const bgSphereY3 = useTransform(scrollY, [0, 3000], [0, -450]);
  const textParallaxY = useTransform(scrollY, [0, 500], [0, 80]);
  const heroOpacity = useTransform(scrollY, [0, 600], [1, 0]);

  // Cart operations
  const handleAddToCart = (product: Product) => {
    setCartItems(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, {
        id: product.id,
        name: product.name,
        price: product.price,
        quantity: 1,
        image: product.image,
        description: product.description
      }];
    });
    // Open cart drawer immediately to provide visual feedback
    setIsCartOpen(true);
  };

  const handleUpdateQuantity = (id: string, delta: number) => {
    setCartItems(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = item.quantity + delta;
        return newQty > 0 ? { ...item, quantity: newQty } : item;
      }
      return item;
    }));
  };

  const handleRemoveItem = (id: string) => {
    setCartItems(prev => prev.filter(item => item.id !== id));
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  // Scroll to components smoothly
  const scrollToCatalog = () => {
    const el = document.getElementById("catalog-section");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div ref={containerRef} className="relative min-h-screen bg-zinc-950 text-white overflow-hidden font-sans">
      
      {/* 
        ========================================================================
        1. PREMIUM FLOATING GLASS NAVBAR
        ========================================================================
      */}
      <motion.nav 
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="fixed top-4 left-4 right-4 z-50 mx-auto max-w-7xl rounded-full border border-white/10 bg-zinc-950/70 p-4 backdrop-blur-md shadow-lg"
      >
        <div className="flex items-center justify-between px-4 sm:px-6">
          {/* Logo */}
          <div className="flex items-center gap-2 cursor-pointer group" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <div className="relative flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-orange-600 shadow-md transition-transform group-hover:scale-105">
              <Sparkles className="h-5 w-5 text-white" />
              <div className="absolute inset-0 rounded-full bg-orange-500/20 blur-md group-hover:blur-lg transition-all" />
            </div>
            <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-white via-zinc-200 to-amber-300 bg-clip-text text-transparent">
              PAWGLASS
            </span>
          </div>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-zinc-400">
            <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="transition-colors hover:text-white cursor-pointer">Home</button>
            <button onClick={scrollToCatalog} className="transition-colors hover:text-white cursor-pointer">Hot Drops</button>
            <a href="#benefits" className="transition-colors hover:text-white cursor-pointer">Our Guarantee</a>
            <a href="#reviews" className="transition-colors hover:text-white cursor-pointer">Success Stories</a>
          </div>

          {/* Shopping Cart Button */}
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsCartOpen(true)}
              className="group relative flex h-10 items-center gap-2 rounded-full border border-white/10 bg-white/5 px-5 transition-all hover:bg-white/10 hover:border-white/20 active:scale-[0.97] cursor-pointer"
            >
              <ShoppingBag className="h-4.5 w-4.5 text-zinc-300 group-hover:text-white transition-colors" />
              <span className="hidden sm:inline text-xs font-semibold text-zinc-300 group-hover:text-white">Cart</span>
              
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-orange-600 text-[10px] font-bold text-white shadow-md animate-bounce">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Mobile Menu Toggle */}
            <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="md:hidden flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 hover:bg-white/10 transition-colors">
              {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </motion.nav>

      {/* Mobile Menu Dropdown */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-24 left-4 right-4 z-40 rounded-3xl border border-white/10 bg-zinc-950/95 p-6 backdrop-blur-2xl shadow-xl flex flex-col gap-4 md:hidden"
          >
            <button onClick={() => { setIsMobileMenuOpen(false); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="text-left py-2 border-b border-white/5 text-zinc-300 hover:text-white">Home</button>
            <button onClick={() => { setIsMobileMenuOpen(false); scrollToCatalog(); }} className="text-left py-2 border-b border-white/5 text-zinc-300 hover:text-white">Hot Drops</button>
            <a href="#benefits" onClick={() => setIsMobileMenuOpen(false)} className="text-left py-2 border-b border-white/5 text-zinc-300 hover:text-white">Our Guarantee</a>
            <a href="#reviews" onClick={() => setIsMobileMenuOpen(false)} className="text-left py-2 border-b border-white/5 text-zinc-300 hover:text-white">Success Stories</a>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 
        ========================================================================
        2. PARALLAX AMBIENT GLOW BACKDROPS
        ========================================================================
      */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        <motion.div 
          style={{ y: bgSphereY1 }}
          className="absolute top-[15%] -left-[10%] w-[500px] h-[500px] bg-gradient-to-tr from-amber-500/10 via-orange-600/5 to-transparent rounded-full blur-[120px]"
        />
        <motion.div 
          style={{ y: bgSphereY2 }}
          className="absolute top-[45%] -right-[15%] w-[600px] h-[600px] bg-gradient-to-bl from-blue-500/10 via-purple-600/5 to-transparent rounded-full blur-[150px]"
        />
        <motion.div 
          style={{ y: bgSphereY3 }}
          className="absolute bottom-[10%] left-[20%] w-[550px] h-[550px] bg-gradient-to-tr from-emerald-500/10 via-teal-600/5 to-transparent rounded-full blur-[130px]"
        />
      </div>

      {/* 
        ========================================================================
        3. HERO SECTION (WITH PARALLAX WRAPPER)
        ========================================================================
      */}
      <motion.div style={{ y: textParallaxY, opacity: heroOpacity }} className="relative z-10">
        <HeroSection />
      </motion.div>

      {/* 
        ========================================================================
        4. VALUE PROPOSITION & BENIFITS
        ========================================================================
      */}
      <section id="benefits" className="relative z-10 py-16 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-1.5 rounded-full border border-orange-500/30 bg-orange-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-orange-400 mb-4">
              <Crown className="w-3.5 h-3.5" />
              World Class Standards
            </div>
            <h2 className="text-4xl sm:text-5xl font-bold tracking-tight mb-6">
              Why Pets & Owners Love <br />
              <span className="bg-gradient-to-r from-amber-400 via-orange-500 to-[#ffcd75] bg-clip-text text-transparent">Our Premium Toys</span>
            </h2>
            <p className="text-lg text-zinc-400">
              We vet every supplier and test every product for chewing safety, intelligent activation, and mental agility.
            </p>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              icon: Truck,
              title: "Free Worldwide Shipping",
              desc: "Get your premium pet toy shipped directly to your door anywhere on Earth, fully insured and tracked 24/7.",
              color: "from-amber-400/20 to-orange-500/0 border-amber-500/20"
            },
            {
              icon: ShieldCheck,
              title: "100% Non-Toxic Promise",
              desc: "Every toy is crafted from BPA-free, upcycled medical felt or heavy duty natural rubber. Pet safety is non-negotiable.",
              color: "from-blue-500/20 to-purple-500/0 border-blue-500/20"
            },
            {
              icon: Gift,
              title: "Wagging Tail Guarantee",
              desc: "If your furry friend isn't absolutely obsessed with their new toy, return it within 30 days for a full, hassle-free refund.",
              color: "from-emerald-500/20 to-teal-500/0 border-emerald-500/20"
            }
          ].map((benefit, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6, delay: i * 0.15 }}
              whileHover={{ y: -8, scale: 1.01 }}
              className={`relative overflow-hidden rounded-3xl border ${benefit.color} bg-white/5 p-8 backdrop-blur-xl transition-all cursor-pointer`}
            >
              <div className="absolute top-0 right-0 -mr-8 -mt-8 h-32 w-32 rounded-full bg-white/5 blur-2xl" />
              <div className="relative z-10 flex flex-col h-full justify-between">
                <div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/20 mb-6">
                    <benefit.icon className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="text-xl font-bold mb-4">{benefit.title}</h3>
                  <p className="text-sm text-zinc-400 leading-relaxed">{benefit.desc}</p>
                </div>
                <div className="mt-8 flex items-center gap-1 text-xs font-semibold text-orange-400 hover:text-orange-300">
                  Read policy <CheckCircle className="w-3.5 h-3.5" />
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Interactive Physics Playground */}
        <motion.div 
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="mt-20 max-w-5xl mx-auto"
        >
          <div className="text-center max-w-2xl mx-auto mb-10">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-orange-500/30 bg-orange-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-orange-400 mb-4 font-heading">
              <Sparkles className="w-3.5 h-3.5" />
              Pet-Toy Simulator
            </div>
            <h3 className="text-3xl font-bold tracking-tight font-heading">
              Test Our Smart Toy Agility
            </h3>
            <p className="text-sm text-zinc-400 mt-2 font-sans">
              Move your mouse inside the cosmic grid to simulate the floating spring motion of our premium smart toys. Click to activate squeaks!
            </p>
          </div>
          <InteractivePlayground />
        </motion.div>
      </section>

      {/* 
        ========================================================================
        5. PRODUCT CATALOG (CORE DROPSHIPPING SHOWCASE)
        ========================================================================
      */}
      <section id="catalog-section" className="relative z-10 py-16 sm:py-24 border-t border-white/5 bg-zinc-950/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-amber-400 mb-4">
              <Sparkles className="w-3.5 h-3.5" />
              Trending Drops
            </div>
            <h2 className="text-4xl sm:text-5xl font-bold tracking-tight mb-4">
              Explore Our Hot Toy Drops
            </h2>
            <p className="text-base text-zinc-400">
              Interactive, durable, and highly addictive puzzles and chases designed for curious dogs and cats.
            </p>
          </div>

          {/* Catalog Component integration */}
          <StoreCatalog onAddToCart={handleAddToCart} />
        </div>
      </section>

      {/* 
        ========================================================================
        6. REVIEWS & SOCIAL PROOF
        ========================================================================
      */}
      <section id="reviews" className="relative z-10 py-16 sm:py-24 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-4xl sm:text-5xl font-bold tracking-tight mb-4">
              Loved by 5,000+ Happy Tails
            </h2>
            <p className="text-base text-zinc-400">
              Read how dog and cat owners solved anxiety and hyper-activity with our interactive gear.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                text: "My golden retriever used to chew on everything! The Puzzle Toy keeps him occupied for hours and totally wore out his nervous energy.",
                author: "Sarah M.",
                pet: "Owner of Cooper (Golden Retriever)",
                rating: 5
              },
              {
                text: "The Laser Chase Auto-Ball is a godsend. My cat Luna chases it all day. She lost 2 pounds and is super active and happy now!",
                author: "James D.",
                pet: "Owner of Luna (Bengal Cat)",
                rating: 5
              },
              {
                text: "Absolutely stunning design! The snuffle foraging mat is gorgeous, soft, and easy to wash. cooper loves finding his treats in it.",
                author: "Emily K.",
                pet: "Owner of Bella (French Bulldog)",
                rating: 4.9
              }
            ].map((review, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="rounded-3xl border border-white/10 bg-white/5 p-8 backdrop-blur-xl flex flex-col justify-between"
              >
                <div>
                  <div className="flex gap-1 mb-6">
                    {Array.from({ length: 5 }).map((_, starIndex) => (
                      <Star key={starIndex} className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                    ))}
                  </div>
                  <p className="text-zinc-300 italic text-sm leading-relaxed mb-8">"{review.text}"</p>
                </div>
                <div>
                  <div className="font-semibold text-white">{review.author}</div>
                  <div className="text-xs text-zinc-500 font-medium">{review.pet}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 
        ========================================================================
        7. DYNAMIC CHECKOUT DRAWER
        ========================================================================
      */}
      <StoreCartCheckout 
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
      />

      {/* Floating AI Chatbot Assistant */}
      <ChatBot />

      {/* 
        ========================================================================
        8. PREMIUM FOOTER
        ========================================================================
      */}
      <footer className="relative z-10 py-12 border-t border-white/5 bg-zinc-950/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6 text-sm text-zinc-500">
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-orange-600">
              <Sparkles className="h-3 w-3 text-white" />
            </div>
            <span className="font-bold tracking-tight text-white">PAWGLASS</span>
          </div>
          <div>
            © 2026 PawGlass Dropshipping Inc. All rights reserved. Premium designs for hyper-happy pets.
          </div>
          <div className="flex gap-6">
            <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-white transition-colors">Contact Support</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

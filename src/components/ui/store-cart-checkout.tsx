"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShoppingBag,
  X,
  Plus,
  Minus,
  Trash2,
  CreditCard,
  User,
  Mail,
  MapPin,
  ArrowLeft,
  ArrowRight,
  Lock,
  Sparkles,
  Loader2,
  AlertCircle,
  ShieldCheck
} from "lucide-react";
import { cn } from "@/lib/utils";

// --- AUDIO FEEDBACK UTILITY (SYNTHESIZED WEB AUDIO) ---
// Premium haptic-like sound generator with no static asset requirements.
const playAudioFeedback = (type: "click" | "success" | "remove") => {
  if (typeof window === "undefined") return;
  try {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    
    if (type === "click") {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.frequency.setValueAtTime(1000, ctx.currentTime);
      gain.gain.setValueAtTime(0.015, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.08);
      
      osc.start();
      osc.stop(ctx.currentTime + 0.08);
    } else if (type === "remove") {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.frequency.setValueAtTime(350, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(80, ctx.currentTime + 0.18);
      gain.gain.setValueAtTime(0.02, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.18);
      
      osc.start();
      osc.stop(ctx.currentTime + 0.18);
    } else if (type === "success") {
      const now = ctx.currentTime;
      // Arpeggio chime in F-Major Pentatonic
      const notes = [349.23, 440.00, 523.25, 587.33, 698.46]; // F4, A4, C5, D5, F5
      notes.forEach((freq, index) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + index * 0.06);
        
        gain.gain.setValueAtTime(0, now + index * 0.06);
        gain.gain.linearRampToValueAtTime(0.03, now + index * 0.06 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + index * 0.06 + 0.5);
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        osc.start(now + index * 0.06);
        osc.stop(now + index * 0.06 + 0.55);
      });
    }
  } catch (e) {
    // Fail silently if browser blocks audio autoplay/context
  }
};

// --- DATA STRUCTURES ---
export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
  description?: string;
}

export interface StoreCartCheckoutProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQuantity: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onClearCart: () => void;
}

// --- SUB-COMPONENT: FLOATING LIQUID PARTICLES ---
const LiquidGlowBackground = () => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
    <div className="absolute top-[5%] -left-[10%] w-72 h-72 bg-amber-500/[0.06] rounded-full blur-[100px] animate-pulse duration-[6000ms]" />
    <div className="absolute bottom-[20%] -right-[10%] w-80 h-80 bg-emerald-500/[0.06] rounded-full blur-[120px] animate-pulse duration-[8000ms]" />
    <div className="absolute top-[40%] left-[30%] w-60 h-60 bg-blue-500/[0.04] rounded-full blur-[90px] animate-pulse duration-[5000ms]" />
  </div>
);

// --- COMPONENT IMPLEMENTATION ---
export default function StoreCartCheckout({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart
}: StoreCartCheckoutProps) {
  const [step, setStep] = useState<"cart" | "checkout" | "processing" | "success">("cart");
  const [orderRef, setOrderRef] = useState("");
  
  // Checkout Form states
  const [shippingForm, setShippingForm] = useState({
    name: "",
    email: "",
    address: "",
    city: "",
    zip: ""
  });
  
  const [paymentForm, setPaymentForm] = useState({
    cardName: "",
    cardNumber: "",
    cardExpiry: "",
    cardCvc: ""
  });

  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Reset states when closed / opened
  useEffect(() => {
    if (!isOpen) {
      setTimeout(() => {
        setStep("cart");
        setErrors({});
        setShippingForm({ name: "", email: "", address: "", city: "", zip: "" });
        setPaymentForm({ cardName: "", cardNumber: "", cardExpiry: "", cardCvc: "" });
        setFocusedField(null);
      }, 300);
    }
  }, [isOpen]);

  // Compute pricing
  const subtotal = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const shippingFee = subtotal > 100 || subtotal === 0 ? 0 : 5.99;
  const estimatedTax = subtotal * 0.08;
  const total = subtotal + shippingFee + estimatedTax;

  // Formatting helpers
  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\s+/g, "").replace(/[^0-9]/gi, "");
    let formatted = "";
    for (let i = 0; i < raw.length && i < 16; i++) {
      if (i > 0 && i % 4 === 0) formatted += " ";
      formatted += raw[i];
    }
    setPaymentForm(prev => ({ ...prev, cardNumber: formatted }));
    if (errors.cardNumber) setErrors(prev => ({ ...prev, cardNumber: "" }));
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/[^0-9]/gi, "");
    let formatted = raw;
    if (raw.length > 2) {
      formatted = `${raw.slice(0, 2)}/${raw.slice(2, 4)}`;
    }
    setPaymentForm(prev => ({ ...prev, cardExpiry: formatted }));
    if (errors.cardExpiry) setErrors(prev => ({ ...prev, cardExpiry: "" }));
  };

  const handleCvcChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/[^0-9]/gi, "").slice(0, 4);
    setPaymentForm(prev => ({ ...prev, cardCvc: raw }));
    if (errors.cardCvc) setErrors(prev => ({ ...prev, cardCvc: "" }));
  };

  // Form Validation and submission trigger
  const handleProceedToCheckout = () => {
    playAudioFeedback("click");
    if (cartItems.length > 0) {
      setStep("checkout");
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!shippingForm.name.trim()) newErrors.name = "Full name is required";
    if (!shippingForm.email.trim()) {
      newErrors.email = "Email address is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(shippingForm.email)) {
      newErrors.email = "Please enter a valid email address";
    }
    if (!shippingForm.address.trim()) newErrors.address = "Shipping address is required";
    if (!shippingForm.city.trim()) newErrors.city = "City is required";
    if (!shippingForm.zip.trim()) newErrors.zip = "ZIP/Postal code is required";

    if (!paymentForm.cardName.trim()) newErrors.cardName = "Cardholder name is required";
    if (paymentForm.cardNumber.replace(/\s/g, "").length < 16) {
      newErrors.cardNumber = "Card number must be 16 digits";
    }
    if (!/^(0[1-9]|1[0-2])\/?([0-9]{2})$/.test(paymentForm.cardExpiry)) {
      newErrors.cardExpiry = "Expiry date must be MM/YY";
    }
    if (paymentForm.cardCvc.length < 3) {
      newErrors.cardCvc = "CVC must be 3 or 4 digits";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmitCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) {
      playAudioFeedback("remove"); // Alert buzzer-like feel
      return;
    }

    playAudioFeedback("click");
    setStep("processing");

    // Simulate luxury API gateway speed (1.8s)
    setTimeout(() => {
      const generatedRef = `PET-${Math.floor(100000 + Math.random() * 900000)}-GLS`;
      setOrderRef(generatedRef);
      setStep("success");
      playAudioFeedback("success");
    }, 1800);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end font-sans">
          {/* Backdrop Blur Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => {
              playAudioFeedback("click");
              onClose();
            }}
            className="absolute inset-0 bg-black/50 backdrop-blur-md cursor-pointer animate-fade-in"
          />

          {/* Sliding Glass Drawer */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 220 }}
            className={cn(
              "relative z-10 w-full max-w-lg md:max-w-xl h-full flex flex-col justify-between",
              "bg-zinc-950/75 border-l border-white/10 backdrop-blur-2xl shadow-2xl overflow-hidden text-white"
            )}
          >
            {/* Liquid Background elements inside drawer */}
            <LiquidGlowBackground />

            {/* HEADER */}
            <div className="relative z-10 px-6 py-5 border-b border-white/5 flex items-center justify-between bg-zinc-950/40">
              <div className="flex items-center gap-2">
                <div className="relative p-2 rounded-xl bg-gradient-to-tr from-amber-500/10 to-orange-500/10 border border-amber-500/20">
                  <ShoppingBag className="w-5 h-5 text-amber-400" />
                  {cartItems.length > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 bg-gradient-to-r from-amber-500 to-orange-500 text-zinc-950 font-bold text-[10px] w-5 h-5 rounded-full flex items-center justify-center border border-zinc-950 shadow-lg">
                      {cartItems.reduce((acc, item) => acc + item.quantity, 0)}
                    </span>
                  )}
                </div>
                <div>
                  <h2 className="text-lg font-semibold tracking-tight text-white">
                    {step === "cart" && "Your Pet Cart"}
                    {step === "checkout" && "Secure Checkout"}
                    {step === "processing" && "Verifying Payment"}
                    {step === "success" && "Order Success!"}
                  </h2>
                  <p className="text-[11px] text-zinc-400 font-medium">
                    {step === "cart" && "Review organic picks & goodies"}
                    {step === "checkout" && "Step 2 of 3 • Details & Shipping"}
                    {step === "processing" && "Encrypting transmission..."}
                    {step === "success" && "Welcome to the family"}
                  </p>
                </div>
              </div>

              {step !== "success" && step !== "processing" && (
                <button
                  onClick={() => {
                    playAudioFeedback("click");
                    onClose();
                  }}
                  className="p-2 rounded-xl border border-white/5 hover:border-white/20 bg-white/[0.02] hover:bg-white/[0.08] transition-all hover:scale-105 active:scale-95 text-zinc-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* MAIN CONTENT AREA */}
            <div className="flex-1 overflow-y-auto px-6 py-6 z-10 relative custom-scrollbar flex flex-col">
              {/* STEP 1: CART DISPLAY */}
              {step === "cart" && (
                <div className="flex-1 flex flex-col justify-between">
                  {cartItems.length === 0 ? (
                    <div className="flex-1 flex flex-col items-center justify-center py-16 text-center space-y-4">
                      <div className="w-20 h-20 rounded-full bg-white/[0.02] border border-white/10 flex items-center justify-center text-zinc-500 shadow-inner">
                        <ShoppingBag className="w-8 h-8" />
                      </div>
                      <div className="space-y-1">
                        <h3 className="text-base font-semibold">Your cart is empty</h3>
                        <p className="text-sm text-zinc-400 max-w-xs">
                          Treat your furry friend with our hand-picked healthy food and toys!
                        </p>
                      </div>
                      <button
                        onClick={() => {
                          playAudioFeedback("click");
                          onClose();
                        }}
                        className="px-6 py-2.5 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-sm font-medium transition-all hover:scale-105 active:scale-95 text-amber-400 cursor-pointer"
                      >
                        Explore Store
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {cartItems.map((item) => (
                        <motion.div
                          key={item.id}
                          layout
                          initial={{ opacity: 0, y: 15 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, x: -50 }}
                          className="flex items-center gap-4 p-3 rounded-2xl border border-white/5 bg-white/[0.02] hover:bg-white/[0.05] transition-all group"
                        >
                          {/* Image */}
                          <div className="relative w-16 h-16 rounded-xl overflow-hidden border border-white/10 shrink-0 bg-zinc-900 flex items-center justify-center">
                            {item.image ? (
                              <img
                                src={item.image}
                                alt={item.name}
                                className="w-full h-full object-cover transition-transform group-hover:scale-105"
                              />
                            ) : (
                              <ShoppingBag className="w-6 h-6 text-zinc-600" />
                            )}
                          </div>

                          {/* Details */}
                          <div className="flex-1 min-w-0">
                            <h4 className="text-sm font-semibold text-white truncate group-hover:text-amber-400 transition-colors">
                              {item.name}
                            </h4>
                            <p className="text-xs text-zinc-400 truncate mt-0.5">
                              {item.description || "Organic premium choice"}
                            </p>
                            <span className="inline-block mt-1 text-sm font-bold bg-gradient-to-r from-amber-400 to-orange-400 bg-clip-text text-transparent">
                              ${item.price.toFixed(2)}
                            </span>
                          </div>

                          {/* Controls */}
                          <div className="flex items-center gap-1.5 border border-white/5 bg-zinc-950/60 rounded-xl p-1 shrink-0">
                            <button
                              onClick={() => {
                                playAudioFeedback("click");
                                onUpdateQuantity(item.id, -1);
                              }}
                              disabled={item.quantity <= 1}
                              className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5 disabled:opacity-40 disabled:hover:bg-transparent transition-all cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="text-xs font-semibold px-1 min-w-[20px] text-center">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => {
                                playAudioFeedback("click");
                                onUpdateQuantity(item.id, 1);
                              }}
                              className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5 transition-all cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          {/* Remove */}
                          <button
                            onClick={() => {
                              playAudioFeedback("remove");
                              onRemoveItem(item.id);
                            }}
                            className="p-2 rounded-xl text-zinc-500 hover:text-red-400 hover:bg-red-500/10 border border-transparent hover:border-red-500/10 transition-all shrink-0 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* STEP 2: CHECKOUT DIALOG */}
              {step === "checkout" && (
                <form onSubmit={handleSubmitCheckout} className="space-y-6 flex-1 flex flex-col">
                  {/* Glass Interactive 3D Bank Card Simulation */}
                  <div className="w-full py-2">
                    <motion.div
                      className={cn(
                        "relative w-full max-w-[340px] h-[190px] mx-auto rounded-2xl transition-transform duration-700 shadow-[0_15px_35px_rgba(0,0,0,0.4)] cursor-default select-none",
                        focusedField === "cardCvc" ? "[transform:rotateY(180deg)]" : ""
                      )}
                      style={{ transformStyle: "preserve-3d" }}
                    >
                      {/* CARD FRONT */}
                      <div className="absolute inset-0 w-full h-full rounded-2xl p-5 flex flex-col justify-between text-white bg-gradient-to-br from-zinc-800/80 via-white/10 to-zinc-950/90 border border-white/20 backdrop-blur-xl shadow-inner [backface-visibility:hidden]">
                        <div className="flex justify-between items-start">
                          {/* Card Chip & Network */}
                          <div className="w-10 h-7 rounded bg-amber-500/20 border border-amber-500/40 relative overflow-hidden flex items-center justify-center">
                            <div className="w-8 h-5 border border-amber-500/20 rounded-sm grid grid-cols-3 gap-0.5 opacity-60">
                              <div className="border-r border-b border-amber-500/20" />
                              <div className="border-r border-b border-amber-500/20" />
                              <div className="border-b border-amber-500/20" />
                              <div className="border-r border-amber-500/20" />
                              <div className="border-r border-amber-500/20" />
                              <div />
                            </div>
                          </div>
                          <span className="text-xs font-black tracking-widest text-white/60 uppercase">
                            PET PAY
                          </span>
                        </div>

                        {/* Card Number */}
                        <div className="text-lg font-mono tracking-widest text-zinc-100 py-1 drop-shadow-md">
                          {paymentForm.cardNumber || "•••• •••• •••• ••••"}
                        </div>

                        <div className="flex justify-between items-end">
                          <div className="flex flex-col">
                            <span className="text-[8px] uppercase tracking-wider text-zinc-400 font-bold">
                              Cardholder
                            </span>
                            <span className="text-xs font-medium tracking-wide truncate max-w-[170px]">
                              {paymentForm.cardName || "CARDHOLDER NAME"}
                            </span>
                          </div>
                          <div className="flex flex-col items-end">
                            <span className="text-[8px] uppercase tracking-wider text-zinc-400 font-bold">
                              Expires
                            </span>
                            <span className="text-xs font-mono font-medium">
                              {paymentForm.cardExpiry || "MM/YY"}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* CARD BACK */}
                      <div className="absolute inset-0 w-full h-full rounded-2xl py-5 flex flex-col justify-between text-white bg-gradient-to-br from-zinc-950 via-white/5 to-zinc-900 border border-white/20 backdrop-blur-xl shadow-xl [backface-visibility:hidden] [transform:rotateY(180deg)]">
                        <div className="w-full h-9 bg-zinc-900 absolute top-4 left-0" />
                        <div className="mt-10 px-5 flex flex-col gap-4">
                          <div className="flex items-center justify-between">
                            {/* Card signature area */}
                            <div className="flex-1 h-8 bg-white/10 rounded border border-white/5 flex items-center pl-3">
                              <span className="text-[10px] italic tracking-wider text-zinc-400 font-medium">
                                Authorized Signature
                              </span>
                            </div>
                            {/* CVC number */}
                            <div className="w-12 h-8 bg-amber-500/10 border border-amber-500/30 text-amber-400 font-mono text-xs rounded flex items-center justify-center font-bold drop-shadow-[0_0_6px_rgba(245,158,11,0.3)] shadow-inner">
                              {paymentForm.cardCvc || "•••"}
                            </div>
                          </div>
                          <p className="text-[7px] text-zinc-500 text-center leading-normal">
                            This simulated card is protected by ultra-secure Liquid Glass protocols.
                            Transaction is mock-verified. Do not supply valid assets.
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  </div>

                  {/* FORM FIELDS - STEP-BY-STEP */}
                  <div className="space-y-4">
                    {/* Header Group */}
                    <div className="flex items-center gap-1.5 text-xs font-bold text-amber-400 uppercase tracking-widest border-b border-white/5 pb-2">
                      <User className="w-3.5 h-3.5" />
                      <span>Shipping Details</span>
                    </div>

                    {/* Full Name & Email */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="relative">
                        <User className="absolute left-3.5 top-3 w-4 h-4 text-zinc-500 pointer-events-none" />
                        <input
                          type="text"
                          placeholder="Your Full Name"
                          value={shippingForm.name}
                          onChange={(e) => {
                            setShippingForm(prev => ({ ...prev, name: e.target.value }));
                            if (errors.name) setErrors(prev => ({ ...prev, name: "" }));
                          }}
                          className={cn(
                            "w-full pl-10 pr-3.5 py-2.5 rounded-xl text-sm border bg-white/[0.02] border-white/10 text-white placeholder-zinc-500 outline-none transition-all",
                            "focus:border-amber-500/60 focus:bg-white/[0.05] focus:ring-2 focus:ring-amber-500/20",
                            errors.name ? "border-red-500/60 focus:ring-red-500/10" : ""
                          )}
                        />
                        {errors.name && (
                          <span className="text-[10px] text-red-400 mt-1 flex items-center gap-1">
                            <AlertCircle className="w-3 h-3 shrink-0" /> {errors.name}
                          </span>
                        )}
                      </div>

                      <div className="relative">
                        <Mail className="absolute left-3.5 top-3 w-4 h-4 text-zinc-500 pointer-events-none" />
                        <input
                          type="email"
                          placeholder="Email Address"
                          value={shippingForm.email}
                          onChange={(e) => {
                            setShippingForm(prev => ({ ...prev, email: e.target.value }));
                            if (errors.email) setErrors(prev => ({ ...prev, email: "" }));
                          }}
                          className={cn(
                            "w-full pl-10 pr-3.5 py-2.5 rounded-xl text-sm border bg-white/[0.02] border-white/10 text-white placeholder-zinc-500 outline-none transition-all",
                            "focus:border-amber-500/60 focus:bg-white/[0.05] focus:ring-2 focus:ring-amber-500/20",
                            errors.email ? "border-red-500/60 focus:ring-red-500/10" : ""
                          )}
                        />
                        {errors.email && (
                          <span className="text-[10px] text-red-400 mt-1 flex items-center gap-1">
                            <AlertCircle className="w-3 h-3 shrink-0" /> {errors.email}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Address & City */}
                    <div className="relative">
                      <MapPin className="absolute left-3.5 top-3 w-4 h-4 text-zinc-500 pointer-events-none" />
                      <input
                        type="text"
                        placeholder="Street Address"
                        value={shippingForm.address}
                        onChange={(e) => {
                          setShippingForm(prev => ({ ...prev, address: e.target.value }));
                          if (errors.address) setErrors(prev => ({ ...prev, address: "" }));
                        }}
                        className={cn(
                          "w-full pl-10 pr-3.5 py-2.5 rounded-xl text-sm border bg-white/[0.02] border-white/10 text-white placeholder-zinc-500 outline-none transition-all",
                          "focus:border-amber-500/60 focus:bg-white/[0.05] focus:ring-2 focus:ring-amber-500/20",
                          errors.address ? "border-red-500/60 focus:ring-red-500/10" : ""
                        )}
                      />
                      {errors.address && (
                        <span className="text-[10px] text-red-400 mt-1 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3 shrink-0" /> {errors.address}
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        placeholder="City"
                        value={shippingForm.city}
                        onChange={(e) => {
                          setShippingForm(prev => ({ ...prev, city: e.target.value }));
                          if (errors.city) setErrors(prev => ({ ...prev, city: "" }));
                        }}
                        className={cn(
                          "w-full px-3.5 py-2.5 rounded-xl text-sm border bg-white/[0.02] border-white/10 text-white placeholder-zinc-500 outline-none transition-all",
                          "focus:border-amber-500/60 focus:bg-white/[0.05] focus:ring-2 focus:ring-amber-500/20",
                          errors.city ? "border-red-500/60 focus:ring-red-500/10" : ""
                        )}
                      />
                      <input
                        type="text"
                        placeholder="ZIP / Postal Code"
                        value={shippingForm.zip}
                        onChange={(e) => {
                          setShippingForm(prev => ({ ...prev, zip: e.target.value }));
                          if (errors.zip) setErrors(prev => ({ ...prev, zip: "" }));
                        }}
                        className={cn(
                          "w-full px-3.5 py-2.5 rounded-xl text-sm border bg-white/[0.02] border-white/10 text-white placeholder-zinc-500 outline-none transition-all",
                          "focus:border-amber-500/60 focus:bg-white/[0.05] focus:ring-2 focus:ring-amber-500/20",
                          errors.zip ? "border-red-500/60 focus:ring-red-500/10" : ""
                        )}
                      />
                    </div>

                    {/* Payment Info group */}
                    <div className="flex items-center gap-1.5 text-xs font-bold text-amber-400 uppercase tracking-widest border-b border-white/5 pb-2 pt-2">
                      <CreditCard className="w-3.5 h-3.5" />
                      <span>Card Details</span>
                    </div>

                    {/* Cardholder name input */}
                    <div className="relative">
                      <User className="absolute left-3.5 top-3 w-4 h-4 text-zinc-500 pointer-events-none" />
                      <input
                        type="text"
                        placeholder="Cardholder Name"
                        value={paymentForm.cardName}
                        onFocus={() => setFocusedField("cardName")}
                        onBlur={() => setFocusedField(null)}
                        onChange={(e) => {
                          setPaymentForm(prev => ({ ...prev, cardName: e.target.value.toUpperCase() }));
                          if (errors.cardName) setErrors(prev => ({ ...prev, cardName: "" }));
                        }}
                        className={cn(
                          "w-full pl-10 pr-3.5 py-2.5 rounded-xl text-sm border bg-white/[0.02] border-white/10 text-white placeholder-zinc-500 outline-none transition-all",
                          "focus:border-amber-500/60 focus:bg-white/[0.05] focus:ring-2 focus:ring-amber-500/20",
                          errors.cardName ? "border-red-500/60 focus:ring-red-500/10" : ""
                        )}
                      />
                      {errors.cardName && (
                        <span className="text-[10px] text-red-400 mt-1 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3 shrink-0" /> {errors.cardName}
                        </span>
                      )}
                    </div>

                    {/* Card number input */}
                    <div className="relative">
                      <CreditCard className="absolute left-3.5 top-3 w-4 h-4 text-zinc-500 pointer-events-none" />
                      <input
                        type="text"
                        placeholder="Card Number"
                        value={paymentForm.cardNumber}
                        onFocus={() => setFocusedField("cardNumber")}
                        onBlur={() => setFocusedField(null)}
                        onChange={handleCardNumberChange}
                        className={cn(
                          "w-full pl-10 pr-3.5 py-2.5 rounded-xl text-sm border bg-white/[0.02] border-white/10 text-white placeholder-zinc-500 outline-none transition-all",
                          "focus:border-amber-500/60 focus:bg-white/[0.05] focus:ring-2 focus:ring-amber-500/20",
                          errors.cardNumber ? "border-red-500/60 focus:ring-red-500/10" : ""
                        )}
                      />
                      {errors.cardNumber && (
                        <span className="text-[10px] text-red-400 mt-1 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3 shrink-0" /> {errors.cardNumber}
                        </span>
                      )}
                    </div>

                    {/* Expiry & CVC input */}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="relative">
                        <input
                          type="text"
                          placeholder="MM/YY"
                          value={paymentForm.cardExpiry}
                          onFocus={() => setFocusedField("cardExpiry")}
                          onBlur={() => setFocusedField(null)}
                          onChange={handleExpiryChange}
                          className={cn(
                            "w-full px-3.5 py-2.5 rounded-xl text-sm border bg-white/[0.02] border-white/10 text-white placeholder-zinc-500 outline-none transition-all",
                            "focus:border-amber-500/60 focus:bg-white/[0.05] focus:ring-2 focus:ring-amber-500/20",
                            errors.cardExpiry ? "border-red-500/60 focus:ring-red-500/10" : ""
                          )}
                        />
                        {errors.cardExpiry && (
                          <span className="text-[10px] text-red-400 mt-1 flex items-center gap-1">
                            <AlertCircle className="w-3 h-3 shrink-0" /> {errors.cardExpiry}
                          </span>
                        )}
                      </div>

                      <div className="relative">
                        <input
                          type="password"
                          placeholder="CVC"
                          value={paymentForm.cardCvc}
                          onFocus={() => setFocusedField("cardCvc")}
                          onBlur={() => setFocusedField(null)}
                          onChange={handleCvcChange}
                          className={cn(
                            "w-full px-3.5 py-2.5 rounded-xl text-sm border bg-white/[0.02] border-white/10 text-white placeholder-zinc-500 outline-none transition-all",
                            "focus:border-amber-500/60 focus:bg-white/[0.05] focus:ring-2 focus:ring-amber-500/20",
                            errors.cardCvc ? "border-red-500/60 focus:ring-red-500/10" : ""
                          )}
                        />
                        {errors.cardCvc && (
                          <span className="text-[10px] text-red-400 mt-1 flex items-center gap-1">
                            <AlertCircle className="w-3 h-3 shrink-0" /> {errors.cardCvc}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </form>
              )}

              {/* STEP 3: PROCESSING OVERLAY */}
              {step === "processing" && (
                <div className="flex-1 flex flex-col items-center justify-center py-20 text-center space-y-6">
                  <div className="relative flex items-center justify-center">
                    {/* Pulsing glow rings */}
                    <div className="absolute w-24 h-24 rounded-full bg-amber-500/10 border border-amber-500/20 animate-ping duration-[2000ms]" />
                    <div className="absolute w-32 h-32 rounded-full bg-orange-500/5 border border-orange-500/10 animate-ping duration-[3000ms]" />
                    <div className="w-16 h-16 rounded-2xl bg-zinc-900 border border-white/10 flex items-center justify-center shadow-2xl relative">
                      <Loader2 className="w-8 h-8 text-amber-400 animate-spin" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-base font-semibold tracking-wide text-white">
                      Processing Secured Checkout
                    </h3>
                    <p className="text-xs text-zinc-400 max-w-xs leading-relaxed mx-auto">
                      Authorizing secure sandbox payment portal. Please do not close or reload the drawer.
                    </p>
                  </div>
                </div>
              )}

              {/* STEP 4: SUCCESS CONFIRMATION OVERLAY */}
              {step === "success" && (
                <div className="flex-1 flex flex-col items-center justify-center py-12 text-center relative">
                  {/* Glowing Sparkle Particle Overlay */}
                  <div className="absolute top-[20%] left-[20%] animate-bounce duration-[4000ms]">
                    <Sparkles className="w-4 h-4 text-emerald-400 opacity-60" />
                  </div>
                  <div className="absolute bottom-[30%] right-[20%] animate-bounce duration-[6000ms]">
                    <Sparkles className="w-5 h-5 text-emerald-300 opacity-55" />
                  </div>

                  {/* Draw-in Neon Checkmark circle */}
                  <motion.div
                    initial={{ scale: 0, rotate: -45 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: "spring", stiffness: 220, damping: 15 }}
                    className={cn(
                      "w-20 h-20 bg-emerald-500/10 border border-emerald-400/40 rounded-full",
                      "flex items-center justify-center text-emerald-400 shadow-inner",
                      "drop-shadow-[0_0_15px_rgba(52,211,153,0.45)]"
                    )}
                  >
                    <svg
                      className="w-10 h-10 stroke-current"
                      viewBox="0 0 24 24"
                      fill="none"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <motion.path
                        d="M20 6L9 17L4 12"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ delay: 0.2, duration: 0.6, ease: "easeOut" }}
                      />
                    </svg>
                  </motion.div>

                  <div className="space-y-3 mt-6">
                    <h3 className="text-xl font-bold tracking-tight text-white">
                      Order Authorized!
                    </h3>
                    <p className="text-sm text-emerald-400 font-semibold drop-shadow-[0_0_8px_rgba(52,211,153,0.3)]">
                      Reference: {orderRef}
                    </p>
                    <p className="text-xs text-zinc-400 max-w-sm leading-relaxed mx-auto">
                      Thank you for trusting us with your pet's happiness! We've sent a detailed
                      receipt and tracking link to <span className="text-zinc-200 font-medium">{shippingForm.email}</span>.
                    </p>
                  </div>

                  {/* receipt card summary */}
                  <div className="w-full max-w-[340px] mt-6 p-4 rounded-2xl bg-white/[0.02] border border-white/5 space-y-3 text-left">
                    <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest border-b border-white/5 pb-2 flex justify-between">
                      <span>Receipt Summary</span>
                      <span>1 Package</span>
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs text-zinc-400">
                        <span>Recipient</span>
                        <span className="text-zinc-200 truncate max-w-[150px]">{shippingForm.name}</span>
                      </div>
                      <div className="flex justify-between text-xs text-zinc-400">
                        <span>Address</span>
                        <span className="text-zinc-200 truncate max-w-[150px]">{shippingForm.address}</span>
                      </div>
                      <div className="flex justify-between text-xs text-zinc-400">
                        <span>Paid Total</span>
                        <span className="text-emerald-400 font-bold">${total.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* FOOTER AREA */}
            {step !== "processing" && (
              <div className="relative z-10 p-6 border-t border-white/5 bg-zinc-950/40 space-y-4">
                {/* PRICING BREAKDOWN (Only visible on Cart review & Checkout form screens) */}
                {(step === "cart" || step === "checkout") && cartItems.length > 0 && (
                  <div className="space-y-2 text-sm border-b border-white/5 pb-4">
                    <div className="flex justify-between text-zinc-400 text-xs">
                      <span>Subtotal</span>
                      <span className="text-zinc-200 font-semibold">${subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-zinc-400 text-xs">
                      <span>Shipping Fee</span>
                      <span className="text-zinc-200 font-semibold">
                        {shippingFee === 0 ? (
                          <span className="text-emerald-400 font-bold uppercase text-[10px] tracking-wider">
                            Free Shipping
                          </span>
                        ) : (
                          `$${shippingFee.toFixed(2)}`
                        )}
                      </span>
                    </div>
                    <div className="flex justify-between text-zinc-400 text-xs">
                      <span>Estimated Tax (8%)</span>
                      <span className="text-zinc-200 font-semibold">${estimatedTax.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-white font-semibold text-base pt-2">
                      <span>Total Due</span>
                      <span className="bg-gradient-to-r from-amber-400 to-orange-400 bg-clip-text text-transparent font-bold">
                        ${total.toFixed(2)}
                      </span>
                    </div>
                  </div>
                )}

                {/* SECURED CHECKOUT SHIELD (Only checkout step) */}
                {step === "checkout" && (
                  <div className="flex items-center justify-center gap-1.5 text-zinc-400 text-[10px] py-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                    <span>256-Bit SSL Mock Encrypted Transaction Guard</span>
                  </div>
                )}

                {/* DYNAMIC ACTION BUTTONS */}
                <div className="flex items-center gap-3">
                  {step === "cart" && (
                    <button
                      onClick={handleProceedToCheckout}
                      disabled={cartItems.length === 0}
                      className={cn(
                        "w-full py-3.5 rounded-xl font-semibold transition-all duration-300",
                        "flex items-center justify-center gap-2 select-none active:scale-[0.98] cursor-pointer",
                        "bg-gradient-to-r from-amber-500 via-orange-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-zinc-950",
                        "disabled:opacity-40 disabled:pointer-events-none",
                        "shadow-[0_0_20px_rgba(245,158,11,0.25)] hover:shadow-[0_0_25px_rgba(245,158,11,0.45)]"
                      )}
                    >
                      <span>Proceed to Checkout</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}

                  {step === "checkout" && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          playAudioFeedback("click");
                          setStep("cart");
                        }}
                        className={cn(
                          "px-4 py-3.5 rounded-xl text-sm font-semibold border border-white/10 hover:border-white/20 bg-white/5 hover:bg-white/10 transition-all cursor-pointer",
                          "flex items-center gap-1.5 active:scale-95 text-zinc-300 hover:text-white"
                        )}
                      >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Back</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleSubmitCheckout}
                        className={cn(
                          "flex-1 py-3.5 rounded-xl font-semibold transition-all duration-300 cursor-pointer",
                          "flex items-center justify-center gap-2 select-none active:scale-[0.98]",
                          "bg-gradient-to-r from-amber-500 via-orange-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-zinc-950",
                          "shadow-[0_0_20px_rgba(245,158,11,0.25)] hover:shadow-[0_0_25px_rgba(245,158,11,0.45)]"
                        )}
                      >
                        <Lock className="w-4 h-4" />
                        <span>Pay Securely ${total.toFixed(2)}</span>
                      </button>
                    </>
                  )}

                  {step === "success" && (
                    <button
                      onClick={() => {
                        playAudioFeedback("click");
                        onClearCart();
                        onClose();
                      }}
                      className={cn(
                        "w-full py-3.5 rounded-xl font-semibold text-sm transition-all duration-300 cursor-pointer",
                        "flex items-center justify-center gap-2 active:scale-95 select-none",
                        "bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-zinc-950",
                        "shadow-[0_0_20px_rgba(16,185,129,0.2)] hover:shadow-[0_0_25px_rgba(16,185,129,0.4)]"
                      )}
                    >
                      <span>Continue Shopping</span>
                      <Sparkles className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

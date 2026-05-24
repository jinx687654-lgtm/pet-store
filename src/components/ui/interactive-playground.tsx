"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion, useMotionValue, useSpring, AnimatePresence } from "framer-motion";
import { Sparkles, Play, RotateCcw, ShieldCheck, Bone, Star } from "lucide-react";

// --- AUDIO FX ---
const playToySqueak = () => {
  if (typeof window === "undefined") return;
  try {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    const now = ctx.currentTime;
    
    // Cute high-pitched rubber squeak arpeggio
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.type = "sine";
    osc.frequency.setValueAtTime(850, now);
    osc.frequency.exponentialRampToValueAtTime(1400, now + 0.08);
    osc.frequency.exponentialRampToValueAtTime(1100, now + 0.16);
    
    gain.gain.setValueAtTime(0.02, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.start(now);
    osc.stop(now + 0.25);
  } catch (e) {
    // Fail silently
  }
};

export default function InteractivePlayground() {
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Cursor coordinate tracking
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  
  // Smooth spring physics for cursor-following pet toy
  const springConfig = { damping: 25, stiffness: 120, mass: 0.8 };
  const ballX = useSpring(mouseX, springConfig);
  const ballY = useSpring(mouseY, springConfig);
  
  // Parallax layers (different speeds/springs)
  const bgX1 = useSpring(useMotionValue(0), { damping: 45, stiffness: 90 });
  const bgY1 = useSpring(useMotionValue(0), { damping: 45, stiffness: 90 });
  
  const bgX2 = useSpring(useMotionValue(0), { damping: 15, stiffness: 40 });
  const bgY2 = useSpring(useMotionValue(0), { damping: 15, stiffness: 40 });

  // Playground state
  const [toyType, setToyType] = useState<"ball" | "bone" | "laser">("ball");
  const [intensity, setIntensity] = useState(50); // Sliders
  const [score, setScore] = useState(0);
  const [isCatching, setIsCatching] = useState(false);
  const [particles, setParticles] = useState<{ id: number; x: number; y: number }[]>([]);

  // Track mouse coordinates relative to container
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    mouseX.set(x - 24); // Center item on cursor
    mouseY.set(y - 24);
    
    // Parallax layers move in opposite/offset ratios
    bgX1.set((x - rect.width / 2) * -0.12);
    bgY1.set((y - rect.height / 2) * -0.12);
    
    bgX2.set((x - rect.width / 2) * 0.08);
    bgY2.set((y - rect.height / 2) * 0.08);
  };

  // Click triggers "Fetch" catch animation
  const handlePlaygroundClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isCatching) return;
    if (!containerRef.current) return;
    
    playToySqueak();
    
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    setIsCatching(true);
    setScore(prev => prev + 1);
    
    // Generate bounce particles
    const newParticles = Array.from({ length: 6 }).map((_, i) => ({
      id: Date.now() + i,
      x: x + (Math.random() - 0.5) * 80,
      y: y + (Math.random() - 0.5) * 80
    }));
    setParticles(prev => [...prev, ...newParticles]);
    
    setTimeout(() => {
      setIsCatching(false);
    }, 800);
  };

  // Reset play score
  const handleReset = (e: React.MouseEvent) => {
    e.stopPropagation();
    setScore(0);
    setParticles([]);
  };

  // Clear old particles
  useEffect(() => {
    if (particles.length > 0) {
      const timer = setTimeout(() => {
        setParticles(prev => prev.slice(6));
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [particles]);

  return (
    <div 
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onClick={handlePlaygroundClick}
      className="relative w-full h-[520px] rounded-3xl border border-white/10 bg-zinc-950/80 backdrop-blur-xl overflow-hidden cursor-crosshair group shadow-2xl select-none"
    >
      {/* 
        ========================================================================
        1. CURSOR-DRIVEN PARALLAX BACKGROUND SHAPES
        ========================================================================
      */}
      {/* Layer 1: Slow / Opposite Direction */}
      <motion.div 
        style={{ x: bgX1, y: bgY1 }}
        className="absolute top-[10%] left-[15%] w-48 h-48 bg-orange-500/[0.04] rounded-full blur-3xl pointer-events-none"
      />
      <motion.div 
        style={{ x: bgX1, y: bgY1 }}
        className="absolute bottom-[15%] right-[20%] w-64 h-64 bg-amber-500/[0.05] rounded-full blur-[80px] pointer-events-none"
      />

      {/* Layer 2: Fast / Friendly Direction */}
      <motion.div 
        style={{ x: bgX2, y: bgY2 }}
        className="absolute top-[30%] right-[25%] flex flex-col items-center opacity-15 pointer-events-none select-none"
      >
        <Bone className="w-16 h-16 text-orange-400 rotate-45" />
        <span className="text-[10px] tracking-wider uppercase font-semibold text-zinc-500 mt-2">DURABILITY RATING: 10/10</span>
      </motion.div>

      <motion.div 
        style={{ x: bgX2, y: bgY2 }}
        className="absolute bottom-[20%] left-[15%] flex flex-col items-center opacity-10 pointer-events-none select-none"
      >
        <Star className="w-12 h-12 text-amber-400 fill-amber-400" />
      </motion.div>

      {/* Grid Overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff03_1px,transparent_1px),linear-gradient(to_bottom,#ffffff03_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />

      {/* 
        ========================================================================
        2. INTERACTIVE CONTROLS MENU (GLASS PANEL)
        ========================================================================
      */}
      <div className="absolute top-6 left-6 z-20 max-w-xs rounded-2xl border border-white/10 bg-zinc-900/60 p-5 backdrop-blur-md flex flex-col gap-4 text-xs">
        <div>
          <h3 className="font-bold text-sm tracking-tight text-white font-heading flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-orange-400 animate-pulse" />
            Cosmic Toy Lab
          </h3>
          <p className="text-[10px] text-zinc-400 mt-1">Move your cursor to drag the active toy. Click to squeeze and fetch!</p>
        </div>

        {/* Toy Switcher */}
        <div className="flex gap-2">
          {["ball", "bone", "laser"].map((type) => (
            <button
              key={type}
              onClick={(e) => { e.stopPropagation(); setToyType(type as any); playToySqueak(); }}
              className={`flex-1 py-1.5 rounded-lg border text-[10px] uppercase font-bold tracking-wider transition-all cursor-pointer ${
                toyType === type 
                  ? "bg-gradient-to-r from-amber-400 to-orange-600 border-transparent text-white shadow-md scale-[1.03]" 
                  : "border-white/10 bg-white/5 text-zinc-400 hover:text-white"
              }`}
            >
              {type}
            </button>
          ))}
        </div>

        {/* Intensity Slider */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-zinc-400">
            <span>TOY BOUNCINESS</span>
            <span className="text-orange-400 font-bold">{intensity}%</span>
          </div>
          <input 
            type="range" 
            min="10" 
            max="100" 
            value={intensity} 
            onChange={(e) => { e.stopPropagation(); setIntensity(Number(e.target.value)); }}
            onClick={(e) => e.stopPropagation()}
            className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-orange-500"
          />
        </div>

        {/* Live Game Score */}
        <div className="flex items-center justify-between border-t border-white/5 pt-3">
          <div className="text-[10px] font-semibold text-zinc-400">PET ENGAGEMENT SCORE:</div>
          <div className="flex items-center gap-2">
            <span className="font-bold text-sm text-white font-heading">{score}</span>
            <button onClick={handleReset} className="p-1 rounded-md bg-white/5 hover:bg-white/10 border border-white/10 transition-colors text-zinc-400 hover:text-white cursor-pointer">
              <RotateCcw className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>

      {/* Info Badge */}
      <div className="absolute bottom-6 left-6 z-20 flex items-center gap-1.5 rounded-full border border-orange-500/20 bg-orange-500/5 px-3 py-1 text-[10px] text-zinc-400 backdrop-blur-sm select-none pointer-events-none">
        <ShieldCheck className="w-3.5 h-3.5 text-orange-400" />
        Simulated physics using Web Audio squeaker.
      </div>

      {/* 
        ========================================================================
        3. CURSOR FOLLOWING "SPRINGY" PET TOY
        ========================================================================
      */}
      <motion.div
        style={{ x: ballX, y: ballY }}
        className="absolute w-12 h-12 rounded-full pointer-events-none z-10"
      >
        {toyType === "ball" && (
          <div className="relative w-full h-full rounded-full bg-gradient-to-br from-amber-400 via-orange-500 to-red-600 shadow-lg border border-white/20 flex items-center justify-center animate-bounce duration-[2000ms]">
            {/* Gloss Highlight */}
            <div className="absolute top-1 left-2 w-3 h-3 rounded-full bg-white/40 blur-[0.5px]" />
            <div className="absolute bottom-1 right-2 w-2 h-2 rounded-full bg-black/30 blur-[0.5px]" />
            <span className="text-xs">🐾</span>
          </div>
        )}

        {toyType === "bone" && (
          <motion.div 
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 8, ease: "linear" }}
            className="relative w-full h-full flex items-center justify-center"
          >
            <div className="w-10 h-3 bg-white rounded-full shadow-lg relative border-y border-white/25">
              {/* Bone Heads */}
              <div className="absolute -left-1.5 -top-1 w-4.5 h-4.5 bg-white rounded-full border-r border-zinc-300" />
              <div className="absolute -left-1.5 -bottom-1 w-4.5 h-4.5 bg-white rounded-full border-r border-zinc-300" />
              <div className="absolute -right-1.5 -top-1 w-4.5 h-4.5 bg-white rounded-full border-l border-zinc-300" />
              <div className="absolute -right-1.5 -bottom-1 w-4.5 h-4.5 bg-white rounded-full border-l border-zinc-300" />
            </div>
          </motion.div>
        )}

        {toyType === "laser" && (
          <div className="relative w-full h-full flex items-center justify-center">
            {/* Outer Pulsing Laser Halo */}
            <div className="absolute w-8 h-8 rounded-full bg-red-500/40 animate-ping" />
            <div className="absolute w-5 h-5 rounded-full bg-red-500/80 animate-pulse blur-[1px]" />
            {/* Inner Core */}
            <div className="absolute w-2 h-2 rounded-full bg-white shadow-[0_0_10px_#ff0000]" />
          </div>
        )}
      </motion.div>

      {/* 
        ========================================================================
        4. "FETCH" SWIPING PET PAW CATCH ANIMATION
        ========================================================================
      */}
      <AnimatePresence>
        {isCatching && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.2, rotate: -45 }}
            animate={{ opacity: 1, scale: 1.1, rotate: 0 }}
            exit={{ opacity: 0, scale: 0.5, rotate: 45 }}
            transition={{ duration: 0.4, ease: [0.175, 0.885, 0.32, 1.275] }}
            style={{ x: ballX, y: ballY }}
            className="absolute -mt-8 -ml-8 w-28 h-28 pointer-events-none z-20"
          >
            <div className="relative w-full h-full bg-orange-600/20 rounded-full border border-orange-500/40 backdrop-blur-sm flex items-center justify-center shadow-lg">
              {/* Cute glowing Pet Paw SVG overlay */}
              <svg className="w-16 h-16 text-orange-400 fill-orange-400 drop-shadow-[0_0_8px_#f97316]" viewBox="0 0 24 24">
                <path d="M12 14c-1.66 0-3 1.34-3 3 0 2 2 3.5 3 4 1-.5 3-2 3-4 0-1.66-1.34-3-3-3zm-4.5-2.5C6.67 11.5 6 12.17 6 13c0 1.1 1.5 2.2 2 2.5.5-.3 2-1.4 2-2.5 0-.83-.67-1.5-1.5-1.5zm9 0c-.83 0-1.5.67-1.5 1.5 0 1.1 1.5 2.2 2 2.5.5-.3 2-1.4 2-2.5 0-.83-.67-1.5-1.5-1.5zm-8-4.5C7.67 7 7 7.67 7 8.5c0 1.1 1.5 2.2 2 2.5.5-.3 2-1.4 2-2.5C11 7.67 10.33 7 9.5 7zm5 0c-.83 0-1.5.67-1.5 1.5 0 1.1 1.5 2.2 2 2.5.5-.3 2-1.4 2-2.5 0-.83-.67-1.5-1.5-1.5z" />
              </svg>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 
        ========================================================================
        5. PHYSICAL SPARKLE / SPLAT PARTICLES ON CLICK
        ========================================================================
      */}
      {particles.map((p) => (
        <motion.div
          key={p.id}
          initial={{ x: p.x, y: p.y, scale: 1, opacity: 1 }}
          animate={{ 
            x: p.x + (Math.random() - 0.5) * (intensity * 2.5), 
            y: p.y + (Math.random() - 0.5) * (intensity * 2.5), 
            scale: 0.1, 
            opacity: 0 
          }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="absolute w-2 h-2 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 z-10 pointer-events-none shadow-[0_0_5px_#f59e0b]"
        />
      ))}
      
      {/* Dynamic Instruction Overlay on Hover */}
      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center pointer-events-none z-0">
        <span className="text-zinc-500 text-xs font-semibold tracking-wider uppercase border border-white/5 bg-zinc-950/80 px-4 py-2 rounded-full shadow-lg backdrop-blur-md translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
          🎮 Interactive Play Mode Active
        </span>
      </div>
    </div>
  );
}

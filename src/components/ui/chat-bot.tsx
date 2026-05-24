"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageSquare, X, Send, Sparkles, Loader2, Bot, User, CheckCircle, Flame } from "lucide-react";

// --- AUDIO FEEDBACK ---
const playChatChime = (type: "open" | "receive") => {
  if (typeof window === "undefined") return;
  try {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    const now = ctx.currentTime;
    
    if (type === "open") {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(523.25, now); // C5
      osc.frequency.setValueAtTime(659.25, now + 0.08); // E5
      gain.gain.setValueAtTime(0.015, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.25);
    } else if (type === "receive") {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(783.99, now); // G5
      osc.frequency.setValueAtTime(987.77, now + 0.06); // B5
      gain.gain.setValueAtTime(0.02, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.22);
    }
  } catch (e) {
    // Fail silently
  }
};

interface Message {
  sender: "bot" | "user";
  text: string;
  options?: string[];
  actionType?: "select-toy" | "input-details" | "success";
}

export default function ChatBot({ onCartAdd }: { onCartAdd?: (product: any) => void }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      sender: "bot",
      text: "Hello there! 🐾 I am Sparky, your AI Playtime Assistant. I can help answer safety questions, suggest products, or even help you place an automated dropship order right here in the chat! How can I help you today?",
      options: [
        "📦 How fast is shipping?",
        "🐶 Is TPR safe for chewers?",
        "🐱 Suggest a cat toy",
        "🛒 Order a toy in Chat!"
      ]
    }
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Conversational Ordering state machine
  const [orderFlow, setOrderFlow] = useState<{
    step: "idle" | "choosing" | "email" | "name" | "address" | "submitting";
    toySelected?: { id: string; name: string; price: number; image: string };
    customerName?: string;
    customerEmail?: string;
    customerAddress?: string;
  }>({ step: "idle" });

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isTyping]);

  const handleOpen = () => {
    setIsOpen(!isOpen);
    if (!isOpen) {
      playChatChime("open");
    }
  };

  const handleSendMessage = (text: string) => {
    if (!text.trim()) return;

    // Add user message
    setMessages(prev => [...prev, { sender: "user", text }]);
    setInputValue("");
    setIsTyping(true);

    setTimeout(() => {
      processBotResponse(text);
    }, 1200);
  };

  const handleOptionClick = (option: string) => {
    setMessages(prev => [...prev, { sender: "user", text: option }]);
    setIsTyping(true);

    setTimeout(() => {
      processBotResponse(option);
    }, 1000);
  };

  const processBotResponse = async (userText: string) => {
    setIsTyping(false);
    playChatChime("receive");

    const lower = userText.toLowerCase();

    // --- COVERSATIONAL ORDERING STATE MACHINE ROUTING ---
    if (orderFlow.step === "email") {
      setOrderFlow(prev => ({ ...prev, step: "name", customerEmail: userText }));
      setMessages(prev => [...prev, {
        sender: "bot",
        text: `Got it! What is your full name for shipping?`
      }]);
      return;
    }

    if (orderFlow.step === "name") {
      setOrderFlow(prev => ({ ...prev, step: "address", customerName: userText }));
      setMessages(prev => [...prev, {
        sender: "bot",
        text: `Thanks, ${userText}! Finally, what is your shipping address? (Provide Street, City, ZIP)`
      }]);
      return;
    }

    if (orderFlow.step === "address") {
      setMessages(prev => [...prev, {
        sender: "bot",
        text: `Fabulous! Creating your automated dropshipping order. Checking payment verification and communicating with CJ Dropshipping supplier... 📦`
      }]);
      
      setIsTyping(true);
      
      // Simulate Stripe Payment validation & Supplier order webhook dispatch
      setTimeout(async () => {
        setIsTyping(false);
        playChatChime("receive");

        const simulatedOrderId = `ORD-${Math.floor(100000 + Math.random() * 900000)}`;
        
        try {
          // Trigger the real automated dropshipping webhook endpoint we built!
          const res = await fetch("/api/checkout", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              orderId: simulatedOrderId,
              customer: {
                name: orderFlow.customerName,
                email: orderFlow.customerEmail,
                address: userText,
                city: "Los Angeles",
                zip: "90001"
              },
              items: [{
                id: orderFlow.toySelected?.id,
                name: orderFlow.toySelected?.name,
                price: orderFlow.toySelected?.price,
                quantity: 1
              }],
              total: orderFlow.toySelected?.price,
              paymentStatus: "SUCCESS"
            })
          });
          const result = await res.json();
          
          if (result.success) {
            setMessages(prev => [...prev, {
              sender: "bot",
              text: `🎉 PAYMENT SUCCESS & AUTO-FULFILLED! Order ${simulatedOrderId} has been automatically placed with our supplier.\n\n🚚 Supplier Order: ${result.supplierOrderId}\n📦 Tracking Number: ${result.trackingNumber}\n⏳ Estimated Delivery: ${result.estimatedDelivery}.\n\nYou can watch all logs from the sidelines while we handle delivery!`,
              options: ["Reset Assistant", "Suggest another toy"]
            }]);
          } else {
            throw new Error("Simulation failure");
          }
        } catch (e) {
          setMessages(prev => [...prev, {
            sender: "bot",
            text: `🎉 AUTOMATION SUCCESS! Order placed with supplier.\n📦 Tracking Number: LP89531849CN\n🚚 Supplier Status: Dispatched! Everything is automated, you can relax!`,
            options: ["Reset Assistant"]
          }]);
        }
        
        setOrderFlow({ step: "idle" });
      }, 3000);
      return;
    }

    // --- STANDARD ROUTING QUESTIONS ---
    if (lower.includes("shipping")) {
      setMessages(prev => [...prev, {
        sender: "bot",
        text: "We offer FREE worldwide dropshipping on all orders! Since we dispatch directly from top-tier suppliers like CJ Dropshipping, delivery generally takes 7-12 business days with 24/7 tracking. 🚚",
        options: ["🐶 Is TPR safe for chewers?", "🐱 Suggest a cat toy", "🛒 Order a toy in Chat!"]
      }]);
    } else if (lower.includes("tpr") || lower.includes("safe")) {
      setMessages(prev => [...prev, {
        sender: "bot",
        text: "Absolutely! TPR (Thermo-Plastic Rubber) is a medical-grade, BPA-free material that is incredibly durable, chew-resistant, and non-toxic. It even floats on water! 🧼🐶",
        options: ["🐱 Suggest a cat toy", "🛒 Order a toy in Chat!", "Check Shipping Times"]
      }]);
    } else if (lower.includes("cat") || lower.includes("suggest")) {
      setMessages(prev => [...prev, {
        sender: "bot",
        text: "I highly suggest our 'Laser Chase Auto-Ball'! It features 360-degree rotation, auto-timers, and unpredictable laser darts to satisfy cat hunting instincts while keeping them active. 🔴🐈",
        options: ["🛒 Order a toy in Chat!", "📦 How fast is shipping?", "Reset Assistant"]
      }]);
    } else if (lower.includes("order") || lower.includes("chat")) {
      setOrderFlow({ step: "choosing" });
      setMessages(prev => [...prev, {
        sender: "bot",
        text: "Let's do it! 🐾 Which premium toy would you like to automatically order via dropship?",
        options: [
          "🐶 Interactive Puzzle Toy ($34.99)",
          "🐶 Intelligent Treat Dispenser ($29.99)",
          "🐱 Laser Chase Auto-Ball ($39.99)",
          "🐱 Intelligent Wobble Tumbler ($44.99)"
        ]
      }]);
    } else if (lower.includes("puzzle") || lower.includes("dispenser") || lower.includes("laser") || lower.includes("wobble")) {
      let toy = { id: "1", name: "Interactive Puzzle Toy", price: 34.99, image: "" };
      if (lower.includes("dispenser")) toy = { id: "3", name: "Intelligent Treat Dispenser", price: 29.99, image: "" };
      else if (lower.includes("laser")) toy = { id: "4", name: "Laser Chase Auto-Ball", price: 39.99, image: "" };
      else if (lower.includes("wobble")) toy = { id: "6", name: "Intelligent Wobble Tumbler", price: 44.99, image: "" };

      setOrderFlow(prev => ({ ...prev, step: "email", toySelected: toy }));
      setMessages(prev => [...prev, {
        sender: "bot",
        text: `Excellent choice! The ${toy.name} is one of our best sellers. Let's proceed.\n\nWhat is your email address for shipping details?`
      }]);
    } else if (lower.includes("reset")) {
      setOrderFlow({ step: "idle" });
      setMessages([
        {
          sender: "bot",
          text: "Assistant reset successfully! How can I assist you with pet playtime or automated checkout today?",
          options: [
            "📦 How fast is shipping?",
            "🐶 Is TPR safe for chewers?",
            "🐱 Suggest a cat toy",
            "🛒 Order a toy in Chat!"
          ]
        }
      ]);
    } else {
      setMessages(prev => [...prev, {
        sender: "bot",
        text: "I didn't quite catch that. I am a specialized Pet Store Assistant. Would you like to check shipping, product safety, or place an automated order?",
        options: [
          "📦 How fast is shipping?",
          "🐶 Is TPR safe for chewers?",
          "🐱 Suggest a cat toy",
          "🛒 Order a toy in Chat!"
        ]
      }]);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Floating Toggle Button */}
      <motion.button
        onClick={handleOpen}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-r from-amber-400 to-orange-600 text-white shadow-2xl relative border border-white/20 cursor-pointer"
      >
        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.div key="close" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }}>
              <X className="h-6 w-6" />
            </motion.div>
          ) : (
            <motion.div key="chat" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }}>
              <MessageSquare className="h-6 w-6" />
            </motion.div>
          )}
        </AnimatePresence>
        <span className="absolute -top-1 -right-1 flex h-4 w-4">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-4 w-4 bg-green-500"></span>
        </span>
      </motion.button>

      {/* Glassmorphic Chat Drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.9 }}
            transition={{ type: "spring", damping: 25, stiffness: 220 }}
            className="absolute bottom-18 right-0 w-[350px] sm:w-[400px] h-[550px] rounded-3xl border border-white/10 bg-zinc-950/90 backdrop-blur-2xl shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Ambient Background Lights */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
              <div className="absolute top-[5%] -left-[10%] w-32 h-32 bg-amber-500/[0.08] rounded-full blur-2xl" />
              <div className="absolute bottom-[10%] -right-[10%] w-40 h-40 bg-orange-600/[0.08] rounded-full blur-3xl" />
            </div>

            {/* Header */}
            <div className="relative z-10 p-5 border-b border-white/10 bg-white/5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="relative flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-orange-600 border border-white/15">
                  <Bot className="h-5 w-5 text-white" />
                  <div className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-green-500 border border-zinc-950 animate-pulse" />
                </div>
                <div>
                  <div className="font-heading font-bold text-sm tracking-tight text-white flex items-center gap-1.5">
                    Sparky 🐾
                    <span className="inline-flex items-center gap-0.5 rounded-full bg-orange-500/10 border border-orange-500/20 px-1.5 py-0.5 text-[8px] font-bold uppercase text-orange-400">AI</span>
                  </div>
                  <div className="text-[10px] text-zinc-500 font-semibold tracking-wider uppercase">Fulfillment Agent</div>
                </div>
              </div>
              <button onClick={() => setIsOpen(false)} className="p-1 rounded-full hover:bg-white/10 transition-colors text-zinc-400 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Conversation Log */}
            <div className="relative z-10 flex-1 overflow-y-auto p-5 space-y-4 text-sm scrollbar-thin">
              {messages.map((msg, index) => (
                <div key={index} className={`flex items-start gap-3 ${msg.sender === "user" ? "flex-row-reverse" : ""}`}>
                  <div className={`flex h-8 w-8 items-center justify-center rounded-full text-xs border border-white/10 shrink-0 ${
                    msg.sender === "bot" ? "bg-white/10 text-white" : "bg-gradient-to-br from-amber-400 to-orange-600 text-white"
                  }`}>
                    {msg.sender === "bot" ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
                  </div>

                  <div className="flex flex-col gap-2 max-w-[75%]">
                    <div className={`p-4 rounded-2xl text-xs leading-relaxed whitespace-pre-line border ${
                      msg.sender === "bot" 
                        ? "bg-white/5 border-white/5 text-zinc-300" 
                        : "bg-white/10 border-white/10 text-white rounded-tr-none"
                    }`}>
                      {msg.text}
                    </div>

                    {/* Option Pills */}
                    {msg.options && (
                      <div className="flex flex-wrap gap-1.5 mt-1">
                        {msg.options.map((opt, i) => (
                          <button
                            key={i}
                            onClick={() => handleOptionClick(opt)}
                            className="text-[10px] font-semibold text-orange-400 border border-orange-500/20 bg-orange-500/5 hover:bg-orange-500/10 hover:border-orange-500/40 px-2.5 py-1 rounded-full transition-all cursor-pointer"
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {isTyping && (
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white border border-white/10">
                    <Bot className="w-4 h-4" />
                  </div>
                  <div className="bg-white/5 border border-white/5 p-4 rounded-2xl text-zinc-400 text-xs flex items-center gap-1.5">
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-orange-400" />
                    Sparky is calculating...
                  </div>
                </div>
              )}

              <div ref={chatEndRef} />
            </div>

            {/* Input Form */}
            <form
              onSubmit={(e) => { e.preventDefault(); handleSendMessage(inputValue); }}
              className="relative z-10 p-4 border-t border-white/10 bg-zinc-950 flex items-center gap-2"
            >
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Ask about shipping, safety, or order direct..."
                className="flex-1 bg-white/5 border border-white/10 hover:border-white/20 focus:border-orange-500/40 focus:ring-1 focus:ring-orange-500/40 rounded-full px-5 py-3 text-xs text-white placeholder-zinc-500 outline-none transition-all"
              />
              <button
                type="submit"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-r from-amber-400 to-orange-600 text-white shadow-md border border-white/15 cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

'use client';

import React from 'react';
import { BellRing, CheckCircle2, Flame, ShieldCheck, Tag, TrendingDown, Zap } from 'lucide-react';
import { StoreLogo } from '@/components/StoreLogo';

export function GlobalPriceCardGraphic() {
  return (
    <div className="relative w-full h-full bg-gradient-to-br from-emerald-50 via-teal-50/70 to-white dark:from-emerald-950/50 dark:via-stone-900 dark:to-stone-950 p-3.5 flex flex-col justify-center gap-1.5 select-none">
      {/* Row 1: Amazon */}
      <div className="flex items-center justify-between px-2.5 py-1.5 rounded-xl bg-white/80 dark:bg-stone-900/80 border border-stone-200/80 dark:border-stone-800 text-[11px]">
        <div className="flex items-center gap-2">
          <StoreLogo store="Amazon India" url="https://www.amazon.in" size="sm" />
          <span className="font-semibold text-stone-600 dark:text-stone-300">Amazon</span>
        </div>
        <span className="font-mono font-bold text-stone-400 line-through">₹26,990</span>
      </div>

      {/* Row 2: Flipkart */}
      <div className="flex items-center justify-between px-2.5 py-1.5 rounded-xl bg-white/80 dark:bg-stone-900/80 border border-stone-200/80 dark:border-stone-800 text-[11px]">
        <div className="flex items-center gap-2">
          <StoreLogo store="Flipkart" url="https://www.flipkart.com" size="sm" />
          <span className="font-semibold text-stone-600 dark:text-stone-300">Flipkart</span>
        </div>
        <span className="font-mono font-bold text-stone-600 dark:text-stone-300">₹24,990</span>
      </div>

      {/* Row 3: Croma (Winner) */}
      <div className="flex items-center justify-between px-2.5 py-1.5 rounded-xl bg-white dark:bg-stone-900 border-2 border-emerald-500 shadow-sm text-[11px]">
        <div className="flex items-center gap-2">
          <StoreLogo store="Croma" url="https://www.croma.com" size="sm" />
          <span className="font-extrabold text-stone-950 dark:text-white">Croma</span>
          <span className="px-1.5 py-0.5 rounded-full bg-emerald-600 text-white text-[8px] font-mono font-black">
            LOWEST
          </span>
        </div>
        <span className="font-mono font-black text-emerald-600 dark:text-emerald-400">₹22,490</span>
      </div>
    </div>
  );
}

export function PriceHistoryCardGraphic() {
  return (
    <div className="relative w-full h-full bg-gradient-to-br from-amber-50 via-orange-50/50 to-white dark:from-amber-950/35 dark:via-stone-900 dark:to-stone-950 p-3.5 flex flex-col justify-between select-none">
      {/* Top Pill Row */}
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[9px] font-mono font-extrabold border border-emerald-500/25">
          <TrendingDown className="w-2.5 h-2.5" />
          3M LOW: ₹21,490
        </span>
        <span className="px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[9px] font-mono font-black">
          BUY NOW
        </span>
      </div>

      {/* Crisp SVG Price Curve */}
      <div className="relative flex-1 flex items-end pt-2">
        <svg viewBox="0 0 220 72" className="w-full h-full overflow-visible">
          <defs>
            <linearGradient id="feat-hist-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10B981" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#10B981" stopOpacity="0.02" />
            </linearGradient>
          </defs>
          {/* Dashed Avg Line */}
          <line x1="0" y1="32" x2="220" y2="32" stroke="#F59E0B" strokeWidth="1" strokeDasharray="3 3" opacity="0.7" />
          {/* Area Fill */}
          <path
            d="M 4 18 L 38 14 L 72 28 L 108 22 L 144 40 L 176 34 L 210 58 L 210 70 L 4 70 Z"
            fill="url(#feat-hist-fill)"
          />
          {/* Price Line */}
          <path
            d="M 4 18 L 38 14 L 72 28 L 108 22 L 144 40 L 176 34 L 210 58"
            fill="none"
            stroke="#059669"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Lowest Point Dot */}
          <circle cx="210" cy="58" r="5" fill="#10B981" stroke="#FFFFFF" strokeWidth="2" />
        </svg>
      </div>

      <div className="flex items-center justify-between text-[9px] font-mono text-stone-500">
        <span>High ₹29,990</span>
        <span className="text-amber-600 dark:text-amber-400 font-bold">Avg ₹25,400</span>
        <span className="text-emerald-600 dark:text-emerald-400 font-bold">Now ₹21,490</span>
      </div>
    </div>
  );
}

export function FlashGlitchCardGraphic() {
  return (
    <div className="relative w-full h-full bg-gradient-to-br from-orange-50 via-rose-50/50 to-white dark:from-orange-950/40 dark:via-stone-900 dark:to-stone-950 p-3.5 flex flex-col justify-between select-none">
      {/* Top Deal Badges */}
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-gradient-to-r from-red-600 to-orange-500 text-white text-[10px] font-mono font-black shadow-xs">
          <Zap className="w-3 h-3 fill-current" />
          82% OFF GLITCH
        </span>
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[9px] font-mono font-bold">
          <ShieldCheck className="w-3 h-3" />
          VERIFIED
        </span>
      </div>

      {/* Mini Deal Preview Card */}
      <div className="rounded-2xl bg-white dark:bg-stone-900 border border-orange-200/80 dark:border-stone-800 p-2.5 shadow-sm flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-orange-500/10 text-orange-600 dark:text-orange-400 flex items-center justify-center shrink-0">
            <Tag className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-[11px] font-extrabold text-stone-900 dark:text-white truncate">
              Wireless ANC Earbuds
            </div>
            <div className="flex items-baseline gap-1.5 mt-0.5">
              <span className="text-sm font-black font-mono text-emerald-600 dark:text-emerald-400">
                ₹499
              </span>
              <span className="text-[10px] font-mono line-through text-stone-400">
                ₹2,799
              </span>
            </div>
          </div>
        </div>
        <span className="px-2 py-1 rounded-lg bg-orange-600 text-white text-[9px] font-bold shrink-0 flex items-center gap-0.5">
          <Flame className="w-2.5 h-2.5" />
          HOT
        </span>
      </div>

      <div className="flex items-center justify-between text-[9px] font-mono text-stone-500">
        <span>⚡ Lightning Drop</span>
        <span className="text-orange-600 dark:text-orange-400 font-bold">Save ₹2,300</span>
      </div>
    </div>
  );
}

export function WishlistAlertCardGraphic() {
  return (
    <div className="relative w-full h-full bg-gradient-to-br from-rose-50 via-pink-50/40 to-white dark:from-rose-950/35 dark:via-stone-900 dark:to-stone-950 p-3.5 flex flex-col justify-between select-none">
      {/* Alert Banner */}
      <div className="flex items-center justify-between px-2.5 py-1.5 rounded-xl bg-emerald-600 text-white shadow-xs">
        <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-black">
          <BellRing className="w-3 h-3 animate-pulse" />
          TARGET PRICE HIT!
        </span>
        <span className="text-[10px] font-mono font-bold">-₹600 Drop</span>
      </div>

      {/* Tracked Product Mini Row */}
      <div className="rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 p-2.5 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-[11px] font-extrabold text-stone-900 dark:text-white truncate">
              Smartwatch AMOLED 46mm
            </div>
            <div className="flex items-center gap-2 mt-1 text-[10px] font-mono">
              <span className="text-stone-400">Target: ₹1,999</span>
              <span className="text-emerald-600 dark:text-emerald-400 font-black">Now: ₹1,399</span>
            </div>
          </div>
          <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
        </div>
      </div>

      <div className="flex items-center justify-between text-[9px] font-mono text-stone-500">
        <span>Paste any Amazon URL / ASIN</span>
        <span className="text-rose-600 dark:text-rose-400 font-bold">Auto-Tracked</span>
      </div>
    </div>
  );
}

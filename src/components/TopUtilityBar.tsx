'use client';

import React from 'react';
import { Languages, Sparkles } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

export function TopUtilityBar() {
  const { language, setLanguage, t } = useLanguage();

  return (
    <div className="w-full bg-stone-950 dark:bg-[#05080F] text-stone-200 border-b border-stone-800/90">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 min-h-8 py-1.5 flex items-center justify-between gap-3 text-[11px]">
        {/* Left subtle spacer / brand status on desktop */}
        <div className="hidden md:flex items-center gap-1.5 text-stone-400 font-mono shrink-0">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span>IN • INR (₹)</span>
        </div>

        {/* Center announcement message */}
        <div className="flex-1 flex items-center justify-center gap-1.5 text-center min-w-0">
          <Sparkles className="w-3 h-3 text-amber-400 shrink-0 hidden sm:inline" />
          <p className="truncate font-medium text-stone-200 tracking-wide">
            {t.topBannerMessage}
          </p>
        </div>

        {/* Right Language Switcher (EN / हिंदी) */}
        <div className="flex items-center gap-1.5 shrink-0">
          <Languages className="w-3.5 h-3.5 text-stone-400 hidden sm:inline" />
          <div
            role="group"
            aria-label="Language selector"
            className="inline-flex items-center p-0.5 rounded-lg bg-stone-900 border border-stone-800"
          >
            <button
              type="button"
              onClick={() => setLanguage('en')}
              className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold transition ${
                language === 'en'
                  ? 'bg-white text-stone-950 shadow-2xs'
                  : 'text-stone-400 hover:text-white'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLanguage('hi')}
              className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition ${
                language === 'hi'
                  ? 'bg-orange-500 text-white shadow-2xs'
                  : 'text-stone-400 hover:text-white'
              }`}
            >
              हिंदी
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

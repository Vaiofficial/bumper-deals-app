'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Check, ChevronDown, Moon, Share2, ShoppingBag, Sun, Zap } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { useTheme } from '@/context/ThemeContext';
import { useSavedCart } from '@/context/SavedCartContext';
import { SavedCartDrawer } from '@/components/SavedCartDrawer';

interface SubpageHeaderProps {
  variant: 'tracker' | 'wishlist' | 'coupons';
}

export function SubpageHeader({ variant }: SubpageHeaderProps) {
  const { t, language } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const { cart } = useSavedCart();
  const [showCartDrawer, setShowCartDrawer] = useState(false);
  const [copiedAppUrl, setCopiedAppUrl] = useState(false);

  const handleCopyAppUrl = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard?.writeText(window.location.origin);
      setCopiedAppUrl(true);
      setTimeout(() => setCopiedAppUrl(false), 2000);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-stone-50/90 dark:bg-[#090D16]/90 backdrop-blur-xl border-b border-stone-200/80 dark:border-stone-800/80 transition-all">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-2.5 sm:gap-4 py-2.5 sm:py-3">
            {/* Brand Mark */}
            <Link href="/" className="flex items-center gap-2 shrink-0 group">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-stone-950 dark:bg-white text-white dark:text-stone-950 flex items-center justify-center shadow-md group-hover:bg-orange-600 dark:group-hover:bg-orange-500 transition-colors">
                <Zap className="w-4 h-4 sm:w-5 sm:h-5 fill-current" />
              </div>
              <span className="font-extrabold tracking-tight text-base sm:text-xl text-stone-950 dark:text-white block leading-tight">
                DropVault
              </span>
            </Link>

            {/* Standard Website Navigation Links (Same Color + Arrow Down Icon) */}
            <nav
              aria-label="Main Navigation"
              className="flex items-center gap-1 sm:gap-5 overflow-x-auto no-scrollbar"
            >
              <Link
                href="/"
                className="relative inline-flex items-center gap-1 py-2 px-2 text-xs sm:text-sm font-bold text-stone-700 dark:text-stone-300 hover:text-stone-950 dark:hover:text-white transition-colors shrink-0"
              >
                <span>{language === 'hi' ? 'होम' : 'Home'}</span>
                <ChevronDown className="w-3.5 h-3.5 opacity-60 shrink-0" />
              </Link>

              <Link
                href="/deals"
                className="relative inline-flex items-center gap-1 py-2 px-2 text-xs sm:text-sm font-bold text-stone-700 dark:text-stone-300 hover:text-stone-950 dark:hover:text-white transition-colors shrink-0"
              >
                <span>{language === 'hi' ? 'डील्स' : 'Deals'}</span>
                <ChevronDown className="w-3.5 h-3.5 opacity-60 shrink-0" />
              </Link>

              <Link
                href="/coupons"
                className={`relative inline-flex items-center gap-1 py-2 px-2 text-xs sm:text-sm font-bold transition-colors shrink-0 ${
                  variant === 'coupons'
                    ? 'text-stone-950 dark:text-white'
                    : 'text-stone-700 dark:text-stone-300 hover:text-stone-950 dark:hover:text-white'
                }`}
              >
                <span>{language === 'hi' ? 'कूपन' : 'Coupons'}</span>
                <ChevronDown className="w-3.5 h-3.5 opacity-60 shrink-0" />
                {variant === 'coupons' && (
                  <span className="absolute inset-x-1 bottom-0 h-0.5 rounded-full bg-stone-950 dark:bg-white" />
                )}
              </Link>

              <Link
                href="/tracker"
                className={`relative inline-flex items-center gap-1 py-2 px-2 text-xs sm:text-sm font-bold transition-colors shrink-0 ${
                  variant === 'tracker'
                    ? 'text-stone-950 dark:text-white'
                    : 'text-stone-700 dark:text-stone-300 hover:text-stone-950 dark:hover:text-white'
                }`}
              >
                <span>{t.globalPrice}</span>
                <ChevronDown className="w-3.5 h-3.5 opacity-60 shrink-0" />
                {variant === 'tracker' && (
                  <span className="absolute inset-x-1 bottom-0 h-0.5 rounded-full bg-stone-950 dark:bg-white" />
                )}
              </Link>

              <Link
                href="/wishlist"
                className={`relative inline-flex items-center gap-1 py-2 px-2 text-xs sm:text-sm font-bold transition-colors shrink-0 ${
                  variant === 'wishlist'
                    ? 'text-stone-950 dark:text-white'
                    : 'text-stone-700 dark:text-stone-300 hover:text-stone-950 dark:hover:text-white'
                }`}
              >
                <span>{t.wishlist}</span>
                <ChevronDown className="w-3.5 h-3.5 opacity-60 shrink-0" />
                {variant === 'wishlist' && (
                  <span className="absolute inset-x-1 bottom-0 h-0.5 rounded-full bg-stone-950 dark:bg-white" />
                )}
              </Link>
            </nav>

            {/* Right: Utilities & Bag */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <div className="hidden sm:flex items-center gap-1">
                <button
                  onClick={toggleTheme}
                  title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
                  className="inline-flex items-center justify-center p-2 rounded-xl bg-white dark:bg-stone-900 border border-stone-200/90 dark:border-stone-800 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 transition active:scale-95"
                >
                  {theme === 'dark' ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5 text-stone-700" />}
                </button>
                <button
                  onClick={handleCopyAppUrl}
                  title="Share DropVault"
                  className="inline-flex items-center justify-center p-2 rounded-xl bg-white dark:bg-stone-900 border border-stone-200/90 dark:border-stone-800 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 transition active:scale-95"
                >
                  {copiedAppUrl ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Share2 className="w-3.5 h-3.5" />}
                </button>
              </div>

              <button
                onClick={() => setShowCartDrawer(true)}
                type="button"
                className="inline-flex items-center justify-center gap-1.5 py-2 px-3 sm:px-3.5 rounded-2xl bg-stone-950 hover:bg-stone-800 dark:bg-white dark:hover:bg-stone-200 text-white dark:text-stone-950 text-xs font-semibold shadow-sm transition-all active:scale-[0.98] shrink-0"
              >
                <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
                <span className="font-bold hidden md:inline">{t.bag}</span>
                <span className="inline-flex items-center justify-center min-w-[18px] h-4.5 px-1 rounded-full text-[10px] font-mono font-bold bg-orange-600 text-white tabular-nums shrink-0">
                  {cart.length}
                </span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <SavedCartDrawer isOpen={showCartDrawer} onClose={() => setShowCartDrawer(false)} />
    </>
  );
}

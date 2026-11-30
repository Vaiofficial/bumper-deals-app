'use client';

import Link from 'next/link';
import { ArrowLeft, Bookmark, Globe } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

interface SubpageHeaderProps {
  variant: 'tracker' | 'wishlist';
}

export function SubpageHeader({ variant }: SubpageHeaderProps) {
  const { t } = useLanguage();

  return (
    <header className="sticky top-0 z-40 backdrop-blur-xl bg-[#FAF9F6]/85 dark:bg-[#0B0F19]/85 border-b border-stone-200/80 dark:border-stone-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-xs font-bold text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{t.backToDeals}</span>
        </Link>

        {variant === 'tracker' ? (
          <div className="flex items-center gap-2 text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400">
            <Globe className="w-4 h-4" />
            <span>{t.tracker.headerLabel}</span>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-xs font-mono font-bold text-orange-600 dark:text-orange-400">
            <Bookmark className="w-4 h-4" />
            <span>{t.wishlistPage.headerLabel}</span>
          </div>
        )}
      </div>
    </header>
  );
}

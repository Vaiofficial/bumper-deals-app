'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Bookmark, Plus, Trash2, ExternalLink, RefreshCw, BellRing, Search, Target, Sparkles, ArrowRight } from 'lucide-react';
import { WishlistItem } from '@/types/deal';
import { injectAffiliateTag } from '@/lib/affiliate';
import { useLanguage } from '@/context/LanguageContext';

export function WishlistTracker() {
  const { t } = useLanguage();
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [urlOrAsin, setUrlOrAsin] = useState('');
  const [targetPrice, setTargetPrice] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const fetchWishlist = async () => {
    try {
      const res = await fetch('/api/wishlist');
      const data = await res.json();
      if (data.success && data.items) {
        setItems(data.items);
      }
    } catch (err) {
      console.error('Error fetching wishlist:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWishlist();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlOrAsin || !targetPrice) return;
    setSubmitting(true);
    setErrorMsg('');

    try {
      const res = await fetch('/api/wishlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ urlOrAsin, targetPrice: parseFloat(targetPrice) }),
      });
      const data = await res.json();
      if (data.success) {
        setUrlOrAsin('');
        setTargetPrice('');
        fetchWishlist();
      } else {
        setErrorMsg(data.error || 'Failed to add item');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Error occurred');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRemove = async (id: string) => {
    try {
      await fetch(`/api/wishlist?id=${id}`, { method: 'DELETE' });
      fetchWishlist();
    } catch (err) {
      console.error('Failed to remove:', err);
    }
  };

  const hitsCount = items.filter((i) => i.currentPrice <= i.targetPrice).length;

  return (
    <div className="space-y-6 mb-12">
      {/* Top Page Summary Header */}
      <div className="rounded-3xl bg-white dark:bg-slate-900/90 border border-stone-200/90 dark:border-slate-800 p-5 sm:p-7 shadow-vault">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-stone-200/80 dark:border-slate-800">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center text-orange-600 dark:text-orange-400 shrink-0">
              <Bookmark className="w-5 h-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="font-extrabold text-xl sm:text-2xl tracking-tight text-stone-950 dark:text-white">
                  {t.wishlistPage.title}
                </h1>
                <span className="text-[11px] font-mono font-semibold px-2.5 py-0.5 rounded-full bg-stone-100 dark:bg-slate-800 text-stone-700 dark:text-slate-300 border border-stone-200/80 dark:border-slate-700">
                  {items.length} {t.wishlistPage.trackedSuffix}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
                {t.wishlistPage.subtitle}
              </p>
            </div>
          </div>

          {/* Live Summary Metrics */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="px-3.5 py-2 rounded-xl bg-stone-50 dark:bg-slate-800/80 border border-stone-200/80 dark:border-slate-700/80 text-center min-w-[84px]">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Watching
              </div>
              <div className="text-sm font-extrabold font-mono text-stone-950 dark:text-white">
                {items.length}
              </div>
            </div>
            <div className="px-3.5 py-2 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-800/50 text-center min-w-[84px]">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                Targets Hit
              </div>
              <div className="text-sm font-extrabold font-mono text-emerald-700 dark:text-emerald-300">
                {hitsCount}
              </div>
            </div>
          </div>
        </div>

        {/* Add Item Form */}
        <form onSubmit={handleAdd} className="mt-6 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
          <div className="sm:col-span-7">
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              Amazon Product URL or ASIN
            </label>
            <input
              type="text"
              placeholder={t.wishlistPage.inputPlaceholder}
              value={urlOrAsin}
              onChange={(e) => setUrlOrAsin(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-stone-50 dark:bg-slate-800/80 border border-stone-200 dark:border-slate-700 text-xs sm:text-sm text-stone-900 dark:text-stone-100 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition"
            />
          </div>

          <div className="sm:col-span-3">
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              Target Price (₹)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-mono font-bold text-slate-400">
                ₹
              </span>
              <input
                type="number"
                placeholder={t.wishlistPage.targetPlaceholder}
                value={targetPrice}
                onChange={(e) => setTargetPrice(e.target.value)}
                className="w-full pl-7 pr-4 py-2.5 rounded-xl bg-stone-50 dark:bg-slate-800/80 border border-stone-200 dark:border-slate-700 text-xs sm:text-sm text-stone-900 dark:text-stone-100 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 font-mono transition"
              />
            </div>
          </div>

          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={submitting}
              className="w-full px-5 py-2.5 rounded-xl bg-stone-950 hover:bg-stone-800 dark:bg-orange-600 dark:hover:bg-orange-500 text-white text-xs sm:text-sm font-bold transition flex items-center justify-center gap-1.5 shadow-sm disabled:opacity-50"
            >
              {submitting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
              <span>{submitting ? t.wishlistPage.tracking : t.wishlistPage.trackItem}</span>
            </button>
          </div>
        </form>

        {errorMsg && (
          <div className="p-3 mt-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-xs">
            {errorMsg}
          </div>
        )}
      </div>

      {/* Loading Skeleton */}
      {loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-28 rounded-2xl border border-stone-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 animate-pulse"
            />
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && items.length === 0 && (
        <div className="rounded-3xl bg-white dark:bg-slate-900/90 border border-stone-200/90 dark:border-slate-800 p-6 sm:p-10 shadow-vault">
          <div className="max-w-xl mx-auto text-center">
            <div className="w-12 h-12 rounded-2xl bg-stone-100 dark:bg-slate-800 border border-stone-200 dark:border-slate-700 text-stone-700 dark:text-slate-200 flex items-center justify-center mx-auto mb-4">
              <BellRing className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-extrabold tracking-tight text-stone-950 dark:text-white">
              No tracked products yet
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
              Paste any Amazon India product link or ASIN above with your target price. DropVault will highlight the item as soon as it drops to or below your goal.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mx-auto mt-8">
            <div className="p-4 rounded-2xl bg-stone-50/80 dark:bg-slate-800/50 border border-stone-200/80 dark:border-slate-700/60">
              <div className="w-7 h-7 rounded-lg bg-orange-500/10 text-orange-600 dark:text-orange-400 flex items-center justify-center mb-2.5">
                <Search className="w-3.5 h-3.5" />
              </div>
              <h3 className="text-xs font-bold text-stone-900 dark:text-white">1. Add URL or ASIN</h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                Copy any Amazon product URL or 10-character ASIN code into the form above.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-stone-50/80 dark:bg-slate-800/50 border border-stone-200/80 dark:border-slate-700/60">
              <div className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-2.5">
                <Target className="w-3.5 h-3.5" />
              </div>
              <h3 className="text-xs font-bold text-stone-900 dark:text-white">2. Set Target Price</h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                Enter the exact ₹ price you want to pay before buying.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-stone-50/80 dark:bg-slate-800/50 border border-stone-200/80 dark:border-slate-700/60">
              <div className="w-7 h-7 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-2.5">
                <Sparkles className="w-3.5 h-3.5" />
              </div>
              <h3 className="text-xs font-bold text-stone-900 dark:text-white">3. Catch the Drop</h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                Cards turn emerald with a HIT badge the moment your target is met.
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/deals"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-stone-950 hover:bg-stone-800 dark:bg-white dark:hover:bg-stone-200 text-white dark:text-stone-950 text-xs font-bold transition shadow-sm"
            >
              <span>Browse Live Deals</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/scan"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 dark:bg-slate-800 dark:hover:bg-slate-700 border border-stone-200 dark:border-slate-700 text-stone-800 dark:text-stone-200 text-xs font-bold transition"
            >
              <span>Scan Product Link</span>
            </Link>
          </div>
        </div>
      )}

      {/* Tracked Items Grid */}
      {!loading && items.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item) => {
            const isMet = item.currentPrice <= item.targetPrice;
            return (
              <div
                key={item.id}
                className={`p-3 rounded-xl border flex items-center justify-between gap-3 ${
                  isMet
                    ? 'bg-emerald-50 dark:bg-emerald-950/20 border-emerald-300 dark:border-emerald-500/40'
                    : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800/80'
                }`}
              >
                <div className="flex items-center gap-3 overflow-hidden">
                  {item.imageUrl && (
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-10 h-10 object-contain rounded-lg bg-white dark:bg-white/5 p-1 shrink-0 border border-slate-200 dark:border-transparent"
                    />
                  )}
                  <div className="overflow-hidden">
                    <h4 className="font-medium text-xs text-slate-800 dark:text-slate-200 truncate">{item.title}</h4>
                    <div className="flex items-center gap-2 mt-0.5 text-[11px]">
                      <span className="font-bold text-slate-900 dark:text-white">₹{item.currentPrice.toLocaleString('en-IN')}</span>
                      <span className="text-slate-500">| Target: ₹{item.targetPrice.toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  {isMet ? (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500 text-white dark:text-black flex items-center gap-1 animate-pulse">
                      <BellRing className="w-3 h-3" /> HIT
                    </span>
                  ) : null}
                  <a
                    href={injectAffiliateTag(item.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 transition"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <button
                    onClick={() => handleRemove(item.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-slate-200 dark:hover:bg-slate-800 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Ticket,
  Search,
  Copy,
  Check,
  ExternalLink,
  ShieldCheck,
  Globe,
  ThumbsUp,
  ThumbsDown,
  RefreshCw,
  Tag,
  List,
  LayoutGrid,
} from 'lucide-react';
import {
  COUPON_CATEGORIES,
  CURATED_COUPONS,
  CouponCategory,
  CouponOffer,
} from '@/lib/couponVault';
import { DealItem } from '@/types/deal';
import { injectAffiliateTag } from '@/lib/affiliate';
import { StoreLogo } from '@/components/StoreLogo';

function getProxiedImageUrl(url?: string): string {
  if (!url) return '';
  if (url.startsWith('https://m.media-amazon.com/')) {
    return `/api/image-proxy?url=${encodeURIComponent(url)}`;
  }
  return url;
}

const POPULAR_STORES = [
  'Amazon',
  'Flipkart',
  'Myntra',
  'Ajio',
  'Nykaa',
  'Swiggy',
  'Croma',
  'MakeMyTrip',
];

export function CouponsVault() {
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<CouponCategory>('all');
  const [curated, setCurated] = useState<CouponOffer[]>(CURATED_COUPONS);
  const [internetCoupons, setInternetCoupons] = useState<CouponOffer[]>([]);
  const [productDeals, setProductDeals] = useState<DealItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [votes, setVotes] = useState<Record<string, 'worked' | 'expired'>>({});
  const [promoViewMode, setPromoViewMode] = useState<'card' | 'list'>('card');
  const [productViewMode, setProductViewMode] = useState<'list' | 'card'>('list');

  const fetchCoupons = useCallback(async (searchText: string, category: CouponCategory) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (searchText.trim()) params.set('q', searchText.trim());
      if (category !== 'all') params.set('category', category);

      const res = await fetch(`/api/coupons?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setCurated(data.curated || []);
        setInternetCoupons(data.internet || []);
        setProductDeals(data.productDeals || []);
      }
    } catch (err) {
      console.error('Failed to fetch coupons:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCoupons('', activeCategory);
  }, [activeCategory, fetchCoupons]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchCoupons(query, activeCategory);
  };

  const handleQuickStore = (store: string) => {
    setQuery(store);
    fetchCoupons(store, 'all');
    setActiveCategory('all');
  };

  const handleCopy = (id: string, code: string) => {
    navigator.clipboard?.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleVote = (id: string, vote: 'worked' | 'expired') => {
    setVotes((prev) => ({ ...prev, [id]: vote }));
  };

  const combinedCoupons = [...curated, ...internetCoupons];

  return (
    <div className="space-y-8 mb-12">
      {/* Header & Internet Search Hero */}
      <section className="rounded-3xl bg-white dark:bg-slate-900/90 border border-stone-200/90 dark:border-slate-800 p-5 sm:p-7 shadow-vault">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-stone-200/80 dark:border-slate-800">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
              <Ticket className="w-5 h-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="font-extrabold text-xl sm:text-2xl tracking-tight text-stone-950 dark:text-white">
                  Coupon &amp; Promo Code Vault
                </h1>
                <span className="text-[11px] font-mono font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60">
                  {combinedCoupons.length} Codes Ready
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
                Verified store promo codes &amp; live internet coupon lookup across top Indian stores.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <div className="px-3.5 py-2 rounded-xl bg-stone-50 dark:bg-slate-800/80 border border-stone-200/80 dark:border-slate-700/80 text-center min-w-[92px]">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Store Codes
              </div>
              <div className="text-sm font-extrabold font-mono text-stone-950 dark:text-white">
                {combinedCoupons.length}
              </div>
            </div>
            <div className="px-3.5 py-2 rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/50 text-center min-w-[92px]">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                Deal Coupons
              </div>
              <div className="text-sm font-extrabold font-mono text-amber-700 dark:text-amber-300">
                {productDeals.length}
              </div>
            </div>
          </div>
        </div>

        {/* Search Bar */}
        <form onSubmit={handleSearchSubmit} className="mt-6 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search any store or brand on the internet (e.g. Myntra, Nike, Swiggy, Zomato, Croma)..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-stone-50 dark:bg-slate-800/80 border border-stone-200 dark:border-slate-700 text-xs sm:text-sm text-stone-900 dark:text-stone-100 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2.5 rounded-xl bg-stone-950 hover:bg-stone-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold transition flex items-center justify-center gap-2 shadow-sm disabled:opacity-60 shrink-0"
          >
            {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Globe className="w-4 h-4" />}
            <span>{loading ? 'Searching Web...' : 'Find Coupons'}</span>
          </button>
        </form>

        {/* Quick Store Chips */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            Popular stores:
          </span>
          {POPULAR_STORES.map((store) => (
            <button
              key={store}
              type="button"
              onClick={() => handleQuickStore(store)}
              className="px-2.5 py-1 rounded-lg bg-stone-100 hover:bg-stone-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-[11px] font-semibold text-stone-700 dark:text-slate-300 transition"
            >
              {store}
            </button>
          ))}
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                fetchCoupons('', activeCategory);
              }}
              className="px-2.5 py-1 rounded-lg bg-red-50 dark:bg-red-950/40 text-[11px] font-semibold text-red-600 dark:text-red-300 hover:bg-red-100 transition"
            >
              Clear Search
            </button>
          )}
        </div>
      </section>

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        {COUPON_CATEGORIES.map((cat) => {
          const isActive = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCategory(cat.id)}
              className={`h-9 px-3.5 rounded-xl text-xs font-bold border transition whitespace-nowrap shrink-0 ${
                isActive
                  ? 'bg-stone-950 dark:bg-white text-white dark:text-stone-950 border-stone-950 dark:border-white shadow-xs'
                  : 'bg-white dark:bg-slate-900 text-stone-700 dark:text-slate-300 border-stone-200 dark:border-slate-700/80 hover:bg-stone-50 dark:hover:bg-slate-800'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Promo Codes Grid / List */}
      <section aria-label="Promo Codes">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-lg sm:text-xl font-extrabold tracking-tight text-stone-950 dark:text-white">
              {query ? `Promo Codes for "${query}"` : 'Verified Store Promo Codes'}
            </h2>
            {internetCoupons.length > 0 && (
              <span className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                <Globe className="w-3.5 h-3.5" />
                +{internetCoupons.length} live web results
              </span>
            )}
          </div>

          {/* Cards / List View Switcher (Default: Cards) */}
          <div className="inline-flex items-center p-1 rounded-xl bg-stone-100 dark:bg-slate-800/90 border border-stone-200/80 dark:border-slate-700/80">
            <button
              type="button"
              onClick={() => setPromoViewMode('card')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                promoViewMode === 'card'
                  ? 'bg-white dark:bg-slate-900 text-stone-950 dark:text-white shadow-2xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-stone-950 dark:hover:text-white'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Cards</span>
            </button>
            <button
              type="button"
              onClick={() => setPromoViewMode('list')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                promoViewMode === 'list'
                  ? 'bg-white dark:bg-slate-900 text-stone-950 dark:text-white shadow-2xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-stone-950 dark:hover:text-white'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>List</span>
            </button>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="h-48 rounded-2xl border border-stone-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 animate-pulse"
              />
            ))}
          </div>
        ) : combinedCoupons.length === 0 ? (
          <div className="rounded-2xl bg-white dark:bg-slate-900/90 border border-stone-200 dark:border-slate-800 p-8 text-center">
            <p className="text-sm font-bold text-stone-900 dark:text-white">
              No matching promo codes found for &ldquo;{query}&rdquo;
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Try another store name like Amazon, Flipkart, Myntra, Swiggy, or Croma.
            </p>
          </div>
        ) : promoViewMode === 'list' ? (
          <div className="space-y-3">
            {combinedCoupons.map((coupon) => {
              const isCopied = copiedId === coupon.id;
              const userVote = votes[coupon.id];
              const targetUrl = coupon.url.includes('amazon.in')
                ? injectAffiliateTag(coupon.url)
                : coupon.url;

              return (
                <div
                  key={coupon.id}
                  className="rounded-2xl bg-white dark:bg-slate-900/90 border border-stone-200/90 dark:border-slate-800 p-4 shadow-xs hover:shadow-md hover:border-emerald-400/60 dark:hover:border-emerald-500/50 transition flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                    <StoreLogo store={coupon.store} url={coupon.url} size="lg" />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="text-xs font-extrabold text-stone-900 dark:text-white">
                          {coupon.store}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-emerald-600 text-white text-[10px] font-mono font-extrabold">
                          {coupon.discountBadge}
                        </span>
                        {coupon.minSpend && (
                          <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                            {coupon.minSpend}
                          </span>
                        )}
                        {coupon.verified ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-full">
                            <ShieldCheck className="w-3 h-3" />
                            {coupon.successRate}%
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/40 px-2 py-0.5 rounded-full">
                            <Globe className="w-3 h-3" />
                            Web
                          </span>
                        )}
                      </div>
                      <h3 className="text-sm font-extrabold text-stone-950 dark:text-white leading-snug">
                        {coupon.title}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 line-clamp-1">
                        {coupon.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 shrink-0 pt-3 lg:pt-0 border-t lg:border-t-0 border-stone-200/80 dark:border-slate-800">
                    <div className="flex items-center gap-2">
                      <div className="px-3 py-2 rounded-xl bg-stone-50 dark:bg-slate-800/80 border border-dashed border-stone-300 dark:border-slate-600 font-mono text-xs font-extrabold tracking-wider text-stone-900 dark:text-amber-300">
                        {coupon.code}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopy(coupon.id, coupon.code)}
                        className={`h-9 px-3.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition shrink-0 ${
                          isCopied
                            ? 'bg-emerald-600 text-white'
                            : 'bg-stone-950 hover:bg-stone-800 dark:bg-white dark:hover:bg-stone-200 text-white dark:text-stone-950'
                        }`}
                      >
                        {isCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{isCopied ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>

                    <div className="flex items-center gap-1.5 text-[11px]">
                      <button
                        type="button"
                        onClick={() => handleVote(coupon.id, 'worked')}
                        title="Worked"
                        className={`inline-flex items-center gap-1 px-2 py-1.5 rounded-lg border transition ${
                          userVote === 'worked'
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400 text-emerald-700 dark:text-emerald-300 font-bold'
                            : 'border-stone-200 dark:border-slate-700 text-slate-500 hover:text-emerald-600'
                        }`}
                      >
                        <ThumbsUp className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleVote(coupon.id, 'expired')}
                        title="Expired"
                        className={`inline-flex items-center gap-1 px-2 py-1.5 rounded-lg border transition ${
                          userVote === 'expired'
                            ? 'bg-red-50 dark:bg-red-950/40 border-red-400 text-red-700 dark:text-red-300 font-bold'
                            : 'border-stone-200 dark:border-slate-700 text-slate-500 hover:text-red-600'
                        }`}
                      >
                        <ThumbsDown className="w-3 h-3" />
                      </button>
                      <a
                        href={targetUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg font-bold text-emerald-700 dark:text-emerald-400 hover:underline whitespace-nowrap"
                      >
                        <span>Shop</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {combinedCoupons.map((coupon) => {
              const isCopied = copiedId === coupon.id;
              const userVote = votes[coupon.id];
              const targetUrl = coupon.url.includes('amazon.in')
                ? injectAffiliateTag(coupon.url)
                : coupon.url;

              return (
                <div
                  key={coupon.id}
                  className="rounded-2xl bg-white dark:bg-slate-900/90 border border-stone-200/90 dark:border-slate-800 p-5 shadow-xs hover:shadow-md hover:border-emerald-400/60 dark:hover:border-emerald-500/50 transition flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <StoreLogo store={coupon.store} url={coupon.url} size="md" />
                        <div className="min-w-0">
                          <div className="text-xs font-extrabold text-stone-900 dark:text-white truncate">
                            {coupon.store}
                          </div>
                          {coupon.minSpend && (
                            <div className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                              {coupon.minSpend}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {coupon.verified ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-full">
                            <ShieldCheck className="w-3 h-3" />
                            {coupon.successRate}%
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/40 px-2 py-0.5 rounded-full">
                            <Globe className="w-3 h-3" />
                            Web
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="mb-1.5">
                      <span className="inline-block px-2 py-0.5 rounded-md bg-emerald-600 text-white text-[10px] font-mono font-extrabold">
                        {coupon.discountBadge}
                      </span>
                    </div>
                    <h3 className="text-sm font-extrabold text-stone-950 dark:text-white leading-snug">
                      {coupon.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed line-clamp-2">
                      {coupon.description}
                    </p>
                  </div>

                  <div className="mt-4 pt-3.5 border-t border-stone-200/80 dark:border-slate-800 space-y-2.5">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 px-3 py-2 rounded-xl bg-stone-50 dark:bg-slate-800/80 border border-dashed border-stone-300 dark:border-slate-600 font-mono text-xs font-extrabold tracking-wider text-stone-900 dark:text-amber-300 truncate">
                        {coupon.code}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopy(coupon.id, coupon.code)}
                        className={`h-9 px-3.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition shrink-0 ${
                          isCopied
                            ? 'bg-emerald-600 text-white'
                            : 'bg-stone-950 hover:bg-stone-800 dark:bg-white dark:hover:bg-stone-200 text-white dark:text-stone-950'
                        }`}
                      >
                        {isCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{isCopied ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>

                    <div className="flex items-center justify-between text-[11px]">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleVote(coupon.id, 'worked')}
                          className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg border transition ${
                            userVote === 'worked'
                              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400 text-emerald-700 dark:text-emerald-300 font-bold'
                              : 'border-stone-200 dark:border-slate-700 text-slate-500 hover:text-emerald-600'
                          }`}
                        >
                          <ThumbsUp className="w-3 h-3" />
                          <span>Worked</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleVote(coupon.id, 'expired')}
                          className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg border transition ${
                            userVote === 'expired'
                              ? 'bg-red-50 dark:bg-red-950/40 border-red-400 text-red-700 dark:text-red-300 font-bold'
                              : 'border-stone-200 dark:border-slate-700 text-slate-500 hover:text-red-600'
                          }`}
                        >
                          <ThumbsDown className="w-3 h-3" />
                          <span>Expired</span>
                        </button>
                      </div>

                      <a
                        href={targetUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-bold text-emerald-700 dark:text-emerald-400 hover:underline"
                      >
                        <span>Apply &amp; Shop</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Live Product Checkbox Coupons */}
      {productDeals.length > 0 && (
        <section aria-label="Product Coupon Deals" className="pt-4 border-t border-stone-200/80 dark:border-slate-800">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold tracking-tight text-stone-950 dark:text-white flex items-center gap-2">
                <Tag className="w-4 h-4 text-amber-500" />
                <span>Live Amazon Product Coupons</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Products with active check-box or clippable coupons right now.
              </p>
            </div>

            {/* List / Card View Switcher (Default: List) */}
            <div className="inline-flex items-center p-1 rounded-xl bg-stone-100 dark:bg-slate-800/90 border border-stone-200/80 dark:border-slate-700/80">
              <button
                type="button"
                onClick={() => setProductViewMode('list')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                  productViewMode === 'list'
                    ? 'bg-white dark:bg-slate-900 text-stone-950 dark:text-white shadow-2xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-stone-950 dark:hover:text-white'
                }`}
              >
                <List className="w-3.5 h-3.5" />
                <span>List</span>
              </button>
              <button
                type="button"
                onClick={() => setProductViewMode('card')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                  productViewMode === 'card'
                    ? 'bg-white dark:bg-slate-900 text-stone-950 dark:text-white shadow-2xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-stone-950 dark:hover:text-white'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Cards</span>
              </button>
            </div>
          </div>

          {productViewMode === 'list' ? (
            <div className="space-y-3">
              {productDeals.map((deal) => (
                <a
                  key={deal.id}
                  href={injectAffiliateTag(deal.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group rounded-2xl bg-white dark:bg-slate-900/90 border border-stone-200/90 dark:border-slate-800 p-3.5 sm:p-4 hover:shadow-md hover:border-amber-400/60 transition flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl bg-white p-2 border border-stone-200/80 shrink-0 overflow-hidden flex items-center justify-center">
                      <img
                        src={getProxiedImageUrl(deal.imageUrl)}
                        alt={deal.title}
                        onError={(e) => {
                          const target = e.currentTarget;
                          if (deal.imageUrl && target.src !== deal.imageUrl) {
                            target.src = deal.imageUrl;
                          }
                        }}
                        className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 mb-1">
                        <span className="px-2 py-0.5 rounded-md bg-amber-500 text-stone-950 text-[10px] font-mono font-extrabold">
                          {deal.couponText || 'Coupon Off'}
                        </span>
                        {deal.discountPercentage > 0 && (
                          <span className="px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 text-[10px] font-mono font-bold">
                            -{deal.discountPercentage}%
                          </span>
                        )}
                      </div>
                      <h3 className="text-xs sm:text-sm font-bold text-stone-900 dark:text-white line-clamp-2 leading-snug">
                        {deal.title}
                      </h3>
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-stone-200/70 dark:border-slate-800">
                    <div className="flex items-baseline gap-2">
                      <span className="text-base font-black font-mono text-emerald-700 dark:text-emerald-400">
                        ₹{deal.currentPrice.toLocaleString('en-IN')}
                      </span>
                      {deal.originalPrice > deal.currentPrice && (
                        <span className="text-xs font-mono line-through text-stone-400">
                          ₹{deal.originalPrice.toLocaleString('en-IN')}
                        </span>
                      )}
                    </div>
                    <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-stone-950 dark:bg-white text-white dark:text-stone-950 text-xs font-bold group-hover:bg-orange-600 dark:group-hover:bg-orange-500 dark:group-hover:text-white transition">
                      <span>Clip Coupon</span>
                      <ExternalLink className="w-3 h-3" />
                    </span>
                  </div>
                </a>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {productDeals.map((deal) => (
                <a
                  key={deal.id}
                  href={injectAffiliateTag(deal.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group rounded-2xl bg-white dark:bg-slate-900/90 border border-stone-200/90 dark:border-slate-800 p-4 hover:shadow-md hover:border-amber-400/60 transition flex flex-col justify-between"
                >
                  <div>
                    <div className="aspect-square rounded-xl bg-white p-2.5 border border-stone-200/70 mb-3 overflow-hidden relative flex items-center justify-center">
                      <img
                        src={getProxiedImageUrl(deal.imageUrl)}
                        alt={deal.title}
                        onError={(e) => {
                          const target = e.currentTarget;
                          if (deal.imageUrl && target.src !== deal.imageUrl) {
                            target.src = deal.imageUrl;
                          }
                        }}
                        className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                      />
                      <span className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-md bg-amber-500 text-stone-950 text-[10px] font-mono font-extrabold">
                        {deal.couponText || 'Coupon Off'}
                      </span>
                    </div>
                    <h3 className="text-xs font-bold text-stone-900 dark:text-white line-clamp-2 leading-snug">
                      {deal.title}
                    </h3>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-stone-200/70 dark:border-slate-800 flex items-center justify-between">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-sm font-black font-mono text-emerald-700 dark:text-emerald-400">
                        ₹{deal.currentPrice.toLocaleString('en-IN')}
                      </span>
                      {deal.originalPrice > deal.currentPrice && (
                        <span className="text-[11px] font-mono line-through text-stone-400">
                          ₹{deal.originalPrice.toLocaleString('en-IN')}
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] font-bold text-orange-600 dark:text-orange-400 inline-flex items-center gap-0.5">
                      Clip <ExternalLink className="w-3 h-3" />
                    </span>
                  </div>
                </a>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}

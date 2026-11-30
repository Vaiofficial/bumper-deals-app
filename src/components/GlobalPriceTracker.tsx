'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Globe,
  Search,
  RefreshCw,
  ExternalLink,
  Trash2,
  BellRing,
  CheckCircle2,
  BookmarkPlus,
  BarChart3,
  Sparkles,
  ArrowUpRight,
  Clock,
  Layers,
  ShieldCheck,
  CreditCard,
  ThumbsUp,
  AlertTriangle,
  PauseCircle,
  Bell,
  X,
  Loader2,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
  CartesianGrid,
} from 'recharts';
import { GlobalSearchResult, TrackedProduct } from '@/types/deal';
import { injectAffiliateTag } from '@/lib/affiliate';
import { buildTrackedRangeAnalytics, HistoryRange } from '@/lib/trackedAnalytics';
import { StoreLogo } from '@/components/StoreLogo';

interface GlobalPriceTrackerProps {
  initialQuery?: string;
}

const EXAMPLE_SEARCHES = [
  'Sony WH-1000XM5',
  'iPhone 15 128GB',
  'Apple AirPods Pro 2',
  'Samsung Galaxy S24',
];

const RANGE_OPTIONS: { id: HistoryRange; label: string }[] = [
  { id: '1M', label: '1M' },
  { id: '3M', label: '3M' },
  { id: '6M', label: '6M' },
];

export function GlobalPriceTracker({ initialQuery }: GlobalPriceTrackerProps) {
  const [query, setQuery] = useState(initialQuery || '');
  const [targetPrice, setTargetPrice] = useState('');
  const [searching, setSearching] = useState(false);
  const [tracking, setTracking] = useState(false);
  const [refreshingId, setRefreshingId] = useState<string | null>(null);
  const [refreshingAll, setRefreshingAll] = useState(false);
  const [searchResult, setSearchResult] = useState<GlobalSearchResult | null>(null);
  const [trackedItems, setTrackedItems] = useState<TrackedProduct[]>([]);
  const [selectedTrackedId, setSelectedTrackedId] = useState<string | null>(null);
  const [historyRange, setHistoryRange] = useState<HistoryRange>('3M');
  const [alertInput, setAlertInput] = useState('');
  const [savingAlert, setSavingAlert] = useState(false);
  const [alertSavedMsg, setAlertSavedMsg] = useState('');
  const [suggestions, setSuggestions] = useState<{ title: string; price?: number; imageUrl?: string; source: string }[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [comparingRecKey, setComparingRecKey] = useState<string | null>(null);
  const [showRecommendations, setShowRecommendations] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const formatINR = (num: number) => '₹' + Math.round(num).toLocaleString('en-IN');

  const getSafeImageUrl = (url?: string) => {
    if (!url) return '';
    if (url.startsWith('https://m.media-amazon.com/')) {
      return `/api/image-proxy?url=${encodeURIComponent(url)}`;
    }
    return url;
  };

  const runGlobalSearch = useCallback(async (searchTerm: string) => {
    if (!searchTerm.trim()) return;
    setSearching(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'search', query: searchTerm.trim() }),
      });
      const data = await res.json();
      if (data.success && data.result) {
        setSearchResult(data.result);
      } else {
        setErrorMsg(data.error || 'Global search failed');
      }
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Network error during global search');
    } finally {
      setSearching(false);
      setComparingRecKey(null);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch('/api/track');
        const data = await res.json();
        if (active && data.success && Array.isArray(data.items)) {
          setTrackedItems(data.items);
          if (data.items.length > 0) {
            setSelectedTrackedId((prev) => prev || data.items[0].id);
          }
        }
      } catch (err) {
        console.error('Failed to load tracked products:', err);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!initialQuery || !initialQuery.trim()) return;
    const trimmed = initialQuery.trim();
    const timer = setTimeout(() => {
      setQuery(trimmed);
      void runGlobalSearch(trimmed);
    }, 0);
    return () => clearTimeout(timer);
  }, [initialQuery, runGlobalSearch]);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2 || /^https?:\/\//i.test(trimmed) || /^[A-Z0-9]{10}$/i.test(trimmed)) {
      const clearTimer = setTimeout(() => setSuggestions([]), 0);
      return () => clearTimeout(clearTimer);
    }
    let active = true;
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/track?suggest=${encodeURIComponent(trimmed)}`);
        const data = await res.json();
        if (active && data.success && Array.isArray(data.suggestions)) {
          setSuggestions(data.suggestions);
        }
      } catch {
        // ignore suggestion errors
      }
    }, 220);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setShowSuggestions(false);
    void runGlobalSearch(query);
  };

  const handleResetSearch = () => {
    setQuery('');
    setTargetPrice('');
    setSearchResult(null);
    setSuggestions([]);
    setShowSuggestions(false);
    setErrorMsg('');
    if (typeof window !== 'undefined' && window.location.search) {
      window.history.replaceState(null, '', window.location.pathname);
    }
  };

  const handleTrackResult = async () => {
    if (!searchResult || tracking) return;
    setTracking(true);
    setErrorMsg('');
    const minSpin = new Promise((resolve) => setTimeout(resolve, 450));
    try {
      const [res] = await Promise.all([
        fetch('/api/track', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'track',
            query: query.trim() || searchResult.query,
            targetPrice: targetPrice ? parseFloat(targetPrice) : undefined,
            searchResult,
          }),
        }),
        minSpin,
      ]);
      const data = await res.json();
      if (data.success && Array.isArray(data.items)) {
        setTrackedItems(data.items);
        if (data.item?.id) {
          setSelectedTrackedId(data.item.id);
        }
      } else {
        setErrorMsg(data.error || 'Could not track product');
      }
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save tracked product');
    } finally {
      setTracking(false);
    }
  };

  const handleRefresh = async (id?: string) => {
    if (id) setRefreshingId(id);
    else setRefreshingAll(true);

    try {
      const res = await fetch('/api/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'refresh', id }),
      });
      const data = await res.json();
      if (data.success && Array.isArray(data.items)) {
        setTrackedItems(data.items);
      }
    } catch (err) {
      console.error('Failed to refresh tracked prices:', err);
    } finally {
      setRefreshingId(null);
      setRefreshingAll(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/track?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success && Array.isArray(data.items)) {
        setTrackedItems(data.items);
        if (selectedTrackedId === id) {
          setSelectedTrackedId(data.items[0]?.id || null);
        }
      }
    } catch (err) {
      console.error('Failed to remove tracked product:', err);
    }
  };

  const handleClearAllTracked = async () => {
    try {
      const res = await fetch('/api/track?all=true', { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        setTrackedItems([]);
        setSelectedTrackedId(null);
        setAlertInput('');
        setAlertSavedMsg('');
      }
    } catch (err) {
      console.error('Failed to clear tracked products:', err);
    }
  };

  const selectedProduct = useMemo(
    () => trackedItems.find((item) => item.id === selectedTrackedId) || trackedItems[0] || null,
    [trackedItems, selectedTrackedId]
  );

  const handleSelectTracked = (item: TrackedProduct) => {
    setSelectedTrackedId(item.id);
    setAlertInput(item.targetPrice ? String(item.targetPrice) : '');
    setAlertSavedMsg('');
  };

  const handleSaveAlert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct) return;
    setSavingAlert(true);
    setAlertSavedMsg('');
    try {
      const parsed = parseFloat(alertInput);
      const res = await fetch('/api/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'updateTarget',
          id: selectedProduct.id,
          targetPrice: Number.isFinite(parsed) && parsed > 0 ? parsed : undefined,
        }),
      });
      const data = await res.json();
      if (data.success && Array.isArray(data.items)) {
        setTrackedItems(data.items);
        setAlertSavedMsg(parsed > 0 ? `Alert set at ${formatINR(parsed)}` : 'Alert cleared');
      }
    } catch (err) {
      console.error('Failed to update price alert:', err);
    } finally {
      setSavingAlert(false);
    }
  };

  const analytics = useMemo(() => {
    if (!selectedProduct) return null;
    return buildTrackedRangeAnalytics(selectedProduct, historyRange);
  }, [selectedProduct, historyRange]);

  const isCurrentResultTracked = useMemo(() => {
    if (!searchResult) return false;
    const qLower = searchResult.query.toLowerCase();
    return trackedItems.some(
      (t) => t.query.toLowerCase() === qLower || t.title.toLowerCase() === searchResult.canonicalTitle.toLowerCase()
    );
  }, [searchResult, trackedItems]);

  const highestPriceInSearch =
    searchResult && searchResult.offers.length > 1
      ? searchResult.offers[searchResult.offers.length - 1].price
      : 0;
  const spreadSavings =
    searchResult?.lowestOffer && highestPriceInSearch > searchResult.lowestOffer.price
      ? highestPriceInSearch - searchResult.lowestOffer.price
      : 0;

  return (
    <div className="space-y-8">
      {/* Hero Global Search Card */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-stone-950 via-stone-900 to-emerald-950/90 text-white p-5 sm:p-8 border border-stone-800 shadow-2xl">
        <div className="absolute -top-24 -right-24 w-64 h-64 rounded-full bg-emerald-500/15 blur-3xl pointer-events-none" />
        <div className="relative z-10">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
              <Globe className="w-3.5 h-3.5" />
              CROSS-STORE PRICE INTELLIGENCE
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-mono text-stone-300 bg-white/5 border border-white/10">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              Amazon • Flipkart • Croma • Web
            </span>
          </div>

          <h1 className="text-xl sm:text-3xl font-black tracking-tight text-white">
            Find the Lowest Price Anywhere &amp; Track Real History
          </h1>
          <p className="text-xs sm:text-sm text-stone-300 mt-1.5 max-w-2xl">
            Paste any product name, Amazon ASIN, or store URL—even if it isn&apos;t listed on BumperDeals. We scan live stores to find the cheapest offer and record price snapshots over time.
          </p>

          {/* Search Form */}
          <form onSubmit={handleSearchSubmit} className="mt-5 flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-stone-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search any product, ASIN, or paste Amazon / Flipkart URL..."
                value={query}
                onFocus={() => setShowSuggestions(true)}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 180)}
                onChange={(e) => {
                  const val = e.target.value;
                  setQuery(val);
                  setShowSuggestions(true);
                  if (!val.trim()) {
                    setSearchResult(null);
                    setSuggestions([]);
                    setErrorMsg('');
                  }
                }}
                className="w-full pl-11 pr-10 py-3.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 text-sm text-white placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/40 focus:border-emerald-400"
              />
              {(query || searchResult) && (
                <button
                  type="button"
                  onClick={handleResetSearch}
                  title="Clear search & results"
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-stone-300 hover:text-white hover:bg-white/15 transition"
                >
                  <X className="w-4 h-4" />
                </button>
              )}

              {/* Autocomplete Product Recommendations */}
              {showSuggestions && suggestions.length > 0 && (
                <div className="absolute left-0 right-0 top-full mt-2 z-30 rounded-2xl bg-stone-900 border border-stone-700/80 shadow-2xl overflow-hidden">
                  <div className="px-3.5 py-2 text-[10px] font-mono uppercase tracking-wider text-stone-400 border-b border-stone-800">
                    Recommended Matches
                  </div>
                  {suggestions.map((s, idx) => (
                    <button
                      key={`${s.title}-${idx}`}
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        setQuery(s.title);
                        setShowSuggestions(false);
                        void runGlobalSearch(s.title);
                      }}
                      className="w-full px-3.5 py-2.5 flex items-center justify-between gap-3 text-left hover:bg-white/10 transition"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        {s.imageUrl && (
                          <img
                            src={getSafeImageUrl(s.imageUrl)}
                            alt={s.title}
                            className="w-8 h-8 object-contain rounded-lg bg-white p-0.5 shrink-0"
                          />
                        )}
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-white truncate">{s.title}</div>
                          <div className="text-[10px] font-mono text-stone-400">{s.source}</div>
                        </div>
                      </div>
                      {s.price ? (
                        <span className="text-xs font-mono font-bold text-emerald-400 shrink-0">
                          {formatINR(s.price)}
                        </span>
                      ) : null}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <input
              type="number"
              placeholder="Target Alert ₹ (optional)"
              value={targetPrice}
              onChange={(e) => setTargetPrice(e.target.value)}
              className="w-full md:w-48 px-4 py-3.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 text-sm text-white placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/40 focus:border-emerald-400 font-mono"
            />
            <button
              type="submit"
              disabled={searching}
              className="w-full md:w-auto px-6 py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-stone-950 text-sm font-extrabold transition flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/25 disabled:opacity-50"
            >
              {searching ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Globe className="w-4 h-4" />}
              <span>{searching ? 'Scanning Stores...' : 'Find Lowest Price'}</span>
            </button>
          </form>

          {/* Quick Example Chips */}
          <div className="flex flex-wrap items-center gap-2 mt-4">
            <span className="text-[11px] font-mono text-stone-400">Try:</span>
            {EXAMPLE_SEARCHES.map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => {
                  setQuery(sample);
                  void runGlobalSearch(sample);
                }}
                className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-white/5 hover:bg-white/15 text-stone-200 border border-white/10 transition"
              >
                {sample}
              </button>
            ))}
          </div>

          {errorMsg && (
            <div className="mt-4 p-3 rounded-xl bg-red-500/15 border border-red-400/30 text-red-200 text-xs">
              {errorMsg}
            </div>
          )}
        </div>
      </section>

      {/* Live Multi-Store Comparison Results */}
      {searchResult && (
        <section className="rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-5 sm:p-6 shadow-vault">
          <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-stone-200/70 dark:border-stone-800">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-stone-500">
              Search Results for &quot;{searchResult.query}&quot;
            </span>
            <button
              type="button"
              onClick={handleResetSearch}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold text-stone-500 hover:text-stone-900 dark:hover:text-white hover:bg-stone-100 dark:hover:bg-stone-800 transition"
            >
              <X className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Best Price Spotlight */}
            <div className="lg:col-span-5 rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50/60 dark:from-emerald-950/40 dark:to-stone-900 border border-emerald-500/30 p-5 flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-extrabold px-2.5 py-1 rounded-full bg-emerald-600 text-white">
                    <Sparkles className="w-3 h-3" /> LOWEST PRICE ON WEB
                  </span>
                  {spreadSavings > 0 && (
                    <span className="text-[11px] font-mono font-bold px-2.5 py-1 rounded-full bg-orange-500/15 text-orange-700 dark:text-orange-300">
                      Save {formatINR(spreadSavings)} vs highest
                    </span>
                  )}
                </div>

                <div className="flex items-start gap-4">
                  {searchResult.imageUrl && (
                    <img
                      src={getSafeImageUrl(searchResult.imageUrl)}
                      alt={searchResult.canonicalTitle}
                      className="w-20 h-20 object-contain rounded-2xl bg-white p-2 border border-stone-200 shrink-0"
                    />
                  )}
                  <div className="min-w-0">
                    <h2 className="font-bold text-sm sm:text-base text-stone-900 dark:text-white line-clamp-3">
                      {searchResult.canonicalTitle}
                    </h2>
                    {searchResult.lowestOffer && (
                      <div className="flex items-center gap-2 mt-2">
                        <StoreLogo store={searchResult.lowestOffer.store} url={searchResult.lowestOffer.url} size="sm" />
                        <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                          Best Offer via {searchResult.lowestOffer.store}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {searchResult.lowestOffer ? (
                  <div className="mt-5 flex items-baseline gap-2.5">
                    <span className="text-3xl sm:text-4xl font-black font-mono text-emerald-700 dark:text-emerald-400">
                      {formatINR(searchResult.lowestOffer.price)}
                    </span>
                    {searchResult.lowestOffer.originalPrice && (
                      <span className="text-sm font-mono line-through text-stone-400">
                        {formatINR(searchResult.lowestOffer.originalPrice)}
                      </span>
                    )}
                  </div>
                ) : (
                  <p className="mt-4 text-xs text-stone-500">
                    No exact matches returned. Try a shorter model name (e.g. &quot;Sony WH-1000XM5&quot;).
                  </p>
                )}
              </div>

              {searchResult.lowestOffer && (
                <div className="mt-6 flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={handleTrackResult}
                    disabled={tracking}
                    className={`relative overflow-hidden flex-1 px-4 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all disabled:cursor-wait ${
                      tracking
                        ? 'bg-stone-800 dark:bg-stone-200 text-white dark:text-stone-900'
                        : isCurrentResultTracked
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/25'
                        : 'bg-stone-900 dark:bg-white text-white dark:text-stone-900 hover:opacity-90'
                    }`}
                  >
                    {tracking && (
                      <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-pulse pointer-events-none" />
                    )}
                    {tracking ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                        <span>Adding to Tracker...</span>
                      </>
                    ) : isCurrentResultTracked ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span>Tracking Active</span>
                      </>
                    ) : (
                      <>
                        <BookmarkPlus className="w-3.5 h-3.5 shrink-0" />
                        <span>Track History</span>
                      </>
                    )}
                  </button>
                  <a
                    href={injectAffiliateTag(searchResult.lowestOffer.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition"
                  >
                    <span>Buy Lowest</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}
            </div>

            {/* Store-by-Store Price Matrix */}
            <div className="lg:col-span-7 flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-emerald-500" />
                    Store Price Comparison ({searchResult.offers.length} offers)
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {searchResult.sourcesChecked.map((src) => (
                      <span
                        key={src.store}
                        className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${
                          src.status === 'ok'
                            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                            : src.status === 'blocked'
                            ? 'bg-amber-500/10 border-amber-500/30 text-amber-700 dark:text-amber-300'
                            : 'bg-stone-100 dark:bg-stone-800 border-stone-200 dark:border-stone-700 text-stone-500'
                        }`}
                      >
                        {src.store}: {src.status === 'ok' ? src.count : src.status === 'blocked' ? 'limit' : '0'}
                      </span>
                    ))}
                  </div>
                </div>

                {searchResult.offers.length > 0 ? (
                  <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                    {searchResult.offers.map((offer, idx) => {
                      const diffFromLowest = searchResult.lowestOffer
                        ? offer.price - searchResult.lowestOffer.price
                        : 0;
                      const isWinner = idx === 0;
                      return (
                        <div
                          key={`${offer.store}-${offer.price}-${idx}`}
                          className={`group flex items-center justify-between gap-3 p-3.5 rounded-2xl border transition-all ${
                            isWinner
                              ? 'bg-gradient-to-r from-emerald-50 via-teal-50/40 to-white dark:from-emerald-950/35 dark:via-stone-900 dark:to-stone-900 border-emerald-500/40 shadow-sm'
                              : 'bg-stone-50/70 dark:bg-stone-950/50 border-stone-200/80 dark:border-stone-800 hover:border-stone-300 dark:hover:border-stone-700 hover:bg-white dark:hover:bg-stone-900'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span
                              className={`w-6 h-6 rounded-lg font-mono font-extrabold text-[10px] flex items-center justify-center shrink-0 ${
                                isWinner
                                  ? 'bg-emerald-600 text-white shadow-xs'
                                  : 'bg-stone-200/80 dark:bg-stone-800 text-stone-500 dark:text-stone-400'
                              }`}
                            >
                              #{idx + 1}
                            </span>

                            <StoreLogo store={offer.store} url={offer.url} size="md" />

                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="font-bold text-xs text-stone-900 dark:text-white">
                                  {offer.store}
                                </span>
                                {isWinner && (
                                  <span className="text-[9px] font-mono font-extrabold uppercase px-1.5 py-0.5 rounded-full bg-emerald-600 text-white">
                                    Best Price
                                  </span>
                                )}
                                {offer.discountPercentage ? (
                                  <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-md bg-orange-500/10 text-orange-600 dark:text-orange-400">
                                    -{offer.discountPercentage}%
                                  </span>
                                ) : null}
                              </div>
                              <p className="truncate text-[11px] text-stone-500 dark:text-stone-400 mt-0.5">
                                {offer.title}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-3 shrink-0">
                            <div className="text-right">
                              <div
                                className={`font-mono font-black text-sm sm:text-base ${
                                  isWinner ? 'text-emerald-700 dark:text-emerald-400' : 'text-stone-950 dark:text-white'
                                }`}
                              >
                                {formatINR(offer.price)}
                              </div>
                              {diffFromLowest > 0 ? (
                                <div className="text-[10px] font-mono text-stone-400">
                                  +{formatINR(diffFromLowest)} more
                                </div>
                              ) : (
                                <div className="text-[10px] font-mono font-bold text-emerald-600 dark:text-emerald-400">
                                  Lowest
                                </div>
                              )}
                            </div>

                            <a
                              href={injectAffiliateTag(offer.url)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={`inline-flex items-center gap-1 px-3 py-2 rounded-xl text-[11px] font-bold transition shrink-0 ${
                                isWinner
                                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-xs'
                                  : 'bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-200 hover:bg-stone-900 hover:text-white dark:hover:bg-white dark:hover:text-stone-900'
                              }`}
                              title={`Visit ${offer.store}`}
                            >
                              <span className="hidden sm:inline">Visit</span>
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="p-8 text-center rounded-2xl bg-stone-50 dark:bg-stone-950 border border-dashed border-stone-200 dark:border-stone-800 text-xs text-stone-500">
                    No matching offers found across checked stores.
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Recommended / Related Products */}
          {searchResult.recommendations && searchResult.recommendations.length > 0 && (
            <div className="mt-6 pt-5 border-t border-stone-200/80 dark:border-stone-800">
              <button
                type="button"
                onClick={() => setShowRecommendations((prev) => !prev)}
                className="w-full flex items-center justify-between gap-2 text-left mb-3 group"
              >
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-stone-500 group-hover:text-stone-900 dark:group-hover:text-white transition flex items-center gap-2">
                  <span>Recommended Similar Products</span>
                  <span className="px-1.5 py-0.5 rounded-full bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 text-[10px]">
                    {searchResult.recommendations.length}
                  </span>
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-stone-500 group-hover:text-stone-900 dark:group-hover:text-white transition">
                  <span>{showRecommendations ? 'Hide' : 'Show'}</span>
                  {showRecommendations ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </span>
              </button>

              {showRecommendations && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {searchResult.recommendations.map((rec, idx) => (
                  <div
                    key={`${rec.title}-${idx}`}
                    className="p-3 rounded-2xl bg-stone-50/80 dark:bg-stone-950/60 border border-stone-200 dark:border-stone-800 flex flex-col justify-between gap-2.5"
                  >
                    <div className="flex items-start gap-2.5">
                      {rec.imageUrl && (
                        <img
                          src={getSafeImageUrl(rec.imageUrl)}
                          alt={rec.title}
                          className="w-11 h-11 object-contain rounded-xl bg-white p-1 border border-stone-200 shrink-0"
                        />
                      )}
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-stone-900 dark:text-white line-clamp-2">
                          {rec.title}
                        </div>
                        <div className="text-xs font-mono font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
                          {formatINR(rec.price)}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={searching}
                        onClick={() => {
                          const shortTitle = rec.title.split(' ').slice(0, 6).join(' ');
                          setComparingRecKey(`${rec.title}-${idx}`);
                          setQuery(shortTitle);
                          void runGlobalSearch(shortTitle);
                        }}
                        className="flex-1 py-1.5 px-2.5 rounded-xl bg-stone-900 dark:bg-white text-white dark:text-stone-900 text-[11px] font-bold hover:opacity-90 transition flex items-center justify-center gap-1.5 disabled:opacity-60"
                      >
                        {comparingRecKey === `${rec.title}-${idx}` && searching ? (
                          <>
                            <Loader2 className="w-3 h-3 animate-spin shrink-0" />
                            <span>Searching...</span>
                          </>
                        ) : (
                          <span>Compare Web</span>
                        )}
                      </button>
                      <a
                        href={injectAffiliateTag(rec.url)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 rounded-xl bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300 hover:text-emerald-500 transition"
                        title="Open deal"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                ))}
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* Tracked Products & In-Depth Price History Inspector */}
      <section className="rounded-3xl bg-white dark:bg-stone-900 border border-stone-200/90 dark:border-stone-800 p-5 sm:p-6 shadow-vault">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-5 border-b border-stone-200/80 dark:border-stone-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center text-orange-600 dark:text-orange-400">
              <BarChart3 className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-extrabold text-base text-stone-950 dark:text-white flex items-center gap-2">
                Tracked Products &amp; Price History
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300">
                  {trackedItems.length} Active
                </span>
              </h2>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                Deep 1M / 3M / 6M price analysis, effective bank-offer pricing &amp; buy-now timing.
              </p>
            </div>
          </div>

          {trackedItems.length > 0 && (
            <div className="flex items-center gap-2 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => handleRefresh()}
                disabled={refreshingAll}
                className="px-4 py-2 rounded-xl bg-stone-900 dark:bg-white text-white dark:text-stone-900 text-xs font-bold flex items-center gap-1.5 hover:opacity-90 transition disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${refreshingAll ? 'animate-spin' : ''}`} />
                <span>{refreshingAll ? 'Refreshing All...' : 'Refresh All Prices'}</span>
              </button>
              <button
                type="button"
                onClick={handleClearAllTracked}
                className="px-3.5 py-2 rounded-xl bg-stone-100 dark:bg-stone-800 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-stone-600 dark:text-stone-300 hover:text-rose-600 dark:hover:text-rose-400 border border-stone-200 dark:border-stone-700 text-xs font-bold flex items-center gap-1.5 transition"
                title="Clear all tracked products & price history"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Reset All</span>
              </button>
            </div>
          )}
        </div>

        {trackedItems.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left List: Tracked Items */}
            <div className="lg:col-span-4 space-y-2.5 max-h-[680px] overflow-y-auto pr-1">
              {trackedItems.map((item) => {
                const isSelected = selectedProduct?.id === item.id;
                return (
                  <div
                    key={item.id}
                    onClick={() => handleSelectTracked(item)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') handleSelectTracked(item);
                    }}
                    className={`w-full text-left p-3.5 rounded-2xl border cursor-pointer transition ${
                      isSelected
                        ? 'bg-emerald-50/70 dark:bg-emerald-950/25 border-emerald-500/50 shadow-xs'
                        : 'bg-stone-50/70 dark:bg-stone-950/50 border-stone-200 dark:border-stone-800 hover:border-stone-300 dark:hover:border-stone-700'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2.5">
                      <div className="flex items-center gap-3 min-w-0">
                        {item.imageUrl && (
                          <img
                            src={getSafeImageUrl(item.imageUrl)}
                            alt={item.title}
                            className="w-11 h-11 object-contain rounded-xl bg-white p-1 border border-stone-200 shrink-0"
                          />
                        )}
                        <div className="min-w-0">
                          <h4 className="font-bold text-xs text-stone-900 dark:text-white truncate">
                            {item.title}
                          </h4>
                          <div className="flex flex-wrap items-center gap-1.5 mt-1">
                            <span className="font-mono font-extrabold text-xs text-emerald-700 dark:text-emerald-400">
                              {formatINR(item.currentLowestPrice)}
                            </span>
                            <span className="text-[10px] text-stone-500 truncate">
                              via {item.currentLowestStore}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            void handleRefresh(item.id);
                          }}
                          disabled={refreshingId === item.id}
                          className="p-1.5 rounded-lg bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-500 hover:text-emerald-600 transition"
                          title="Refresh live price"
                        >
                          <RefreshCw className={`w-3.5 h-3.5 ${refreshingId === item.id ? 'animate-spin' : ''}`} />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            void handleDelete(item.id);
                          }}
                          className="p-1.5 rounded-lg bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-400 hover:text-red-500 transition"
                          title="Stop tracking"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 mt-2.5 text-[10px] font-mono">
                      {item.isTargetMet && (
                        <span className="inline-flex items-center gap-1 font-bold px-2 py-0.5 rounded-full bg-emerald-500 text-white">
                          <BellRing className="w-2.5 h-2.5" /> TARGET HIT
                        </span>
                      )}
                      {item.targetPrice && !item.isTargetMet && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-stone-200/70 dark:bg-stone-800 text-stone-600 dark:text-stone-300">
                          Alert: {formatINR(item.targetPrice)}
                        </span>
                      )}
                      {item.currentLowestPrice <= item.lowestPriceEver && item.history.length > 1 && (
                        <span className="inline-flex items-center gap-1 font-bold px-2 py-0.5 rounded-full bg-orange-500/15 text-orange-600 dark:text-orange-400">
                          <CheckCircle2 className="w-2.5 h-2.5" /> ALL-TIME LOW
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Right Panel: Selected Product Deep Analytics */}
            {selectedProduct && analytics && (
              <div className="lg:col-span-8 space-y-4">
                {/* Product Header + Timeframe Selector */}
                <div className="rounded-2xl bg-stone-50/70 dark:bg-stone-950/60 border border-stone-200 dark:border-stone-800 p-4 sm:p-5">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-4">
                    <div className="min-w-0">
                      <h3 className="font-bold text-sm sm:text-base text-stone-950 dark:text-white line-clamp-2">
                        {selectedProduct.title}
                      </h3>
                      <p className="text-[11px] font-mono text-stone-500 mt-1 flex items-center gap-1.5">
                        <Clock className="w-3 h-3" />
                        Checked {new Date(selectedProduct.lastCheckedAt).toLocaleString('en-IN')}
                        <span>•</span>
                        <span>{analytics.livePointCount} live snapshots</span>
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {/* 1M / 3M / 6M Range Selector */}
                      <div className="inline-flex p-1 rounded-xl bg-stone-200/70 dark:bg-stone-800 border border-stone-200 dark:border-stone-700">
                        {RANGE_OPTIONS.map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setHistoryRange(opt.id)}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold transition ${
                              historyRange === opt.id
                                ? 'bg-white dark:bg-stone-950 text-stone-950 dark:text-white shadow-xs'
                                : 'text-stone-500 hover:text-stone-900 dark:hover:text-white'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>

                      {selectedProduct.currentLowestUrl && (
                        <a
                          href={injectAffiliateTag(selectedProduct.currentLowestUrl)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 transition"
                        >
                          <span>Buy</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>

                  {/* Selected Range Highest / Average / Lowest KPI Strip */}
                  <div className="grid grid-cols-3 gap-2.5 mb-4">
                    <div className="p-3 rounded-xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800">
                      <div className="text-[10px] font-mono uppercase text-stone-400">
                        {historyRange} Highest
                      </div>
                      <div className="font-mono font-bold text-sm sm:text-base text-rose-600 dark:text-rose-400 mt-0.5">
                        {formatINR(analytics.rangeHighest)}
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800">
                      <div className="text-[10px] font-mono uppercase text-stone-400">
                        {historyRange} Average
                      </div>
                      <div className="font-mono font-bold text-sm sm:text-base text-stone-900 dark:text-white mt-0.5">
                        {formatINR(analytics.rangeAverage)}
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-white dark:bg-stone-900 border border-emerald-500/30 dark:border-emerald-500/20">
                      <div className="text-[10px] font-mono uppercase text-emerald-600 dark:text-emerald-400">
                        {historyRange} Lowest
                      </div>
                      <div className="font-mono font-black text-sm sm:text-base text-emerald-600 dark:text-emerald-400 mt-0.5">
                        {formatINR(analytics.rangeLowest)}
                      </div>
                    </div>
                  </div>

                  {/* Interactive Price History Chart */}
                  <div className="h-56 w-full bg-white dark:bg-stone-900 rounded-2xl p-3 border border-stone-200/80 dark:border-stone-800">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={analytics.timeline} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                        <defs>
                          <linearGradient id={`grad-main-${selectedProduct.id}`} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#10B981" stopOpacity={0.35} />
                            <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#57534E" opacity={0.12} vertical={false} />
                        <XAxis
                          dataKey="date"
                          tick={{ fontSize: 10, fill: '#78716C' }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <YAxis
                          domain={['auto', 'auto']}
                          tickFormatter={(val) => `₹${Math.round(val / 1000)}k`}
                          tick={{ fontSize: 10, fill: '#78716C' }}
                          axisLine={false}
                          tickLine={false}
                          width={45}
                        />
                        <Tooltip
                          content={({ active, payload }) => {
                            if (active && payload && payload.length) {
                              const d = payload[0].payload;
                              return (
                                <div className="bg-stone-900 border border-stone-700 p-2.5 rounded-xl text-[11px] font-mono text-white shadow-xl">
                                  <div className="text-stone-400">{d.date}</div>
                                  <div className="font-bold text-sm text-emerald-400">{formatINR(d.price)}</div>
                                  <div className="text-stone-300">
                                    {d.isLiveSnapshot ? `Live: ${d.store}` : 'Estimated baseline'}
                                  </div>
                                </div>
                              );
                            }
                            return null;
                          }}
                        />
                        <ReferenceLine
                          y={analytics.rangeAverage}
                          stroke="#78716C"
                          strokeDasharray="3 3"
                          label={{ value: 'Avg', fill: '#78716C', fontSize: 10, position: 'insideBottomRight' }}
                        />
                        {selectedProduct.targetPrice ? (
                          <ReferenceLine
                            y={selectedProduct.targetPrice}
                            stroke="#F97316"
                            strokeDasharray="4 4"
                            label={{ value: `Alert ${formatINR(selectedProduct.targetPrice)}`, fill: '#F97316', fontSize: 10, position: 'insideTopRight' }}
                          />
                        ) : null}
                        <Area
                          type="monotone"
                          dataKey="price"
                          stroke="#10B981"
                          strokeWidth={2.5}
                          fillOpacity={1}
                          fill={`url(#grad-main-${selectedProduct.id})`}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Effective Price with Offers */}
                <div className="rounded-2xl bg-gradient-to-r from-emerald-50/80 via-white to-teal-50/50 dark:from-emerald-950/30 dark:via-stone-900 dark:to-stone-900 border border-emerald-500/25 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                      <CreditCard className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                        Effective Price with Offers
                      </div>
                      <p className="text-xs text-stone-600 dark:text-stone-300 mt-0.5">
                        {analytics.effectiveOffer.offerText
                          ? analytics.effectiveOffer.offerText
                          : `Best listed price via ${selectedProduct.currentLowestStore}`}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-baseline gap-2.5 sm:text-right shrink-0">
                    {analytics.effectiveOffer.bankDiscount > 0 && (
                      <span className="text-xs font-mono line-through text-stone-400">
                        {formatINR(analytics.effectiveOffer.basePrice)}
                      </span>
                    )}
                    <span className="text-2xl font-black font-mono text-emerald-700 dark:text-emerald-400">
                      {formatINR(analytics.effectiveOffer.effectivePrice)}
                    </span>
                    {analytics.effectiveOffer.bankDiscount > 0 && (
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-600 text-white">
                        -{formatINR(analytics.effectiveOffer.bankDiscount)} Card
                      </span>
                    )}
                  </div>
                </div>

                {/* "Should you buy this now?" + Set Price Drop Alert */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                  {/* Should You Buy This Now? Gauge Card */}
                  <div className="md:col-span-7 rounded-2xl bg-stone-50/80 dark:bg-stone-950/60 border border-stone-200 dark:border-stone-800 p-4 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-stone-500">
                          Should you buy this now?
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 text-[10px] font-mono font-extrabold px-2.5 py-0.5 rounded-full ${
                            analytics.buyRecommendation.verdict === 'BUY_NOW'
                              ? 'bg-emerald-600 text-white'
                              : analytics.buyRecommendation.verdict === 'GOOD_DEAL'
                              ? 'bg-teal-500/15 text-teal-700 dark:text-teal-300'
                              : analytics.buyRecommendation.verdict === 'WAIT'
                              ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                              : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                          }`}
                        >
                          {analytics.buyRecommendation.verdict === 'BUY_NOW' ||
                          analytics.buyRecommendation.verdict === 'GOOD_DEAL' ? (
                            <ThumbsUp className="w-3 h-3" />
                          ) : analytics.buyRecommendation.verdict === 'WAIT' ? (
                            <PauseCircle className="w-3 h-3" />
                          ) : (
                            <AlertTriangle className="w-3 h-3" />
                          )}
                          {analytics.buyRecommendation.label}
                        </span>
                      </div>

                      <p className="text-xs text-stone-600 dark:text-stone-300">
                        {analytics.buyRecommendation.summary}
                      </p>
                    </div>

                    {/* Visual Price Position Meter */}
                    <div className="mt-4">
                      <div className="relative h-2.5 w-full rounded-full bg-gradient-to-r from-emerald-500 via-amber-400 to-rose-500">
                        <div
                          className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-white dark:bg-stone-950 border-2 border-stone-900 dark:border-white shadow-md transition-all"
                          style={{ left: `${analytics.buyRecommendation.pricePositionPercent}%` }}
                          title={`Current: ${formatINR(selectedProduct.currentLowestPrice)}`}
                        />
                      </div>
                      <div className="flex items-center justify-between text-[10px] font-mono text-stone-500 mt-1.5">
                        <span>Low {formatINR(analytics.rangeLowest)}</span>
                        <span className="font-bold text-stone-800 dark:text-stone-200">
                          Now {formatINR(selectedProduct.currentLowestPrice)}
                        </span>
                        <span>High {formatINR(analytics.rangeHighest)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Set Price Drop Alert Card */}
                  <div className="md:col-span-5 rounded-2xl bg-stone-50/80 dark:bg-stone-950/60 border border-stone-200 dark:border-stone-800 p-4 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400 mb-1">
                        <Bell className="w-3.5 h-3.5" />
                        Set Price Drop Alert
                      </div>
                      <p className="text-[11px] text-stone-500 dark:text-stone-400">
                        Not ready to buy now? Set your target price and we&apos;ll flag when it drops.
                      </p>
                    </div>

                    <form onSubmit={handleSaveAlert} className="mt-3 space-y-2">
                      <div className="flex gap-2">
                        <input
                          type="number"
                          placeholder={String(Math.round(analytics.rangeLowest))}
                          value={alertInput}
                          onChange={(e) => setAlertInput(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 text-xs font-mono text-stone-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500/30"
                        />
                        <button
                          type="submit"
                          disabled={savingAlert}
                          className="px-3.5 py-2 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-bold shrink-0 transition disabled:opacity-50"
                        >
                          {savingAlert ? '...' : 'Set'}
                        </button>
                      </div>
                      {alertSavedMsg ? (
                        <p className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
                          {alertSavedMsg}
                        </p>
                      ) : selectedProduct.targetPrice ? (
                        <p className="text-[11px] font-mono text-stone-500">
                          Active alert: {formatINR(selectedProduct.targetPrice)}
                        </p>
                      ) : null}
                    </form>
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-10 px-4 rounded-2xl bg-stone-50 dark:bg-stone-950 border border-dashed border-stone-200 dark:border-stone-800">
            <Globe className="w-8 h-8 text-emerald-500 mx-auto mb-2 opacity-80" />
            <p className="text-sm font-bold text-stone-800 dark:text-stone-200">No tracked products yet</p>
            <p className="text-xs text-stone-500 mt-1 max-w-md mx-auto">
              Search any product above to find the lowest price across the web, then click &quot;Track History&quot; to monitor price drops over time.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}

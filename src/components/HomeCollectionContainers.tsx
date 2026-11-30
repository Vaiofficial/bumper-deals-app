'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { ArrowRight, Award, BadgePercent, Flame, Star, Tag, Zap } from 'lucide-react';
import { CategoryId, DealItem } from '@/types/deal';
import { useLanguage } from '@/context/LanguageContext';

interface HomeCollectionContainersProps {
  deals: DealItem[];
}

interface CollectionConfig {
  id: string;
  titleEn: string;
  titleHi: string;
  categoryId: CategoryId;
  keywords: string[];
  excludeKeywords?: string[];
  minPrice?: number;
  fallbackBadgePct: number;
}

const COLLECTIONS: CollectionConfig[] = [
  {
    id: 'latest-smartphones',
    titleEn: 'Latest Smartphones',
    titleHi: 'लेटेस्ट स्मार्टफोन',
    categoryId: 'MOBILES',
    keywords: ['smartphone', '5g', 'iphone', 'galaxy', 'oneplus', 'redmi', 'iqoo', 'poco', 'realme'],
    excludeKeywords: ['holder', 'stand', 'adapter', 'cable', 'cover', 'case', 'glass', 'charger', 'power bank', 'powerbank', 'earbuds', 'tripod', 'tablet', 'ipad'],
    minPrice: 5000,
    fallbackBadgePct: 35,
  },
  {
    id: 'headphones-earbuds',
    titleEn: 'Headphones & Earbuds',
    titleHi: 'हेडफोन और ईयरबड्स',
    categoryId: 'AUDIO_HEADPHONES',
    keywords: ['earbuds', 'headphones', 'earphone', 'neckband', 'wh-1000xm', 'tws', 'headset'],
    excludeKeywords: ['cleaning', 'cleaner', 'brush', 'kit', 'case', 'cover', 'dog', 'speaker', 'deodorant', 'perfume', 'helmet', 'power bank', 'powerbank', 'mah', 'charger', 'adapter', 'cable', 'holder', 'stand'],
    minPrice: 400,
    fallbackBadgePct: 65,
  },
  {
    id: 'gadgets',
    titleEn: 'Gadgets',
    titleHi: 'टेक गैजेट्स',
    categoryId: 'ELECTRONICS',
    keywords: ['power bank', 'powerbank', 'ssd', 'webcam', 'mouse', 'keyboard', 'camera', 'usb hub'],
    excludeKeywords: ['tap', 'kitchen', 'cleaning', 'cleaner', 'brush', 'enclosure'],
    minPrice: 300,
    fallbackBadgePct: 60,
  },
  {
    id: 'bags-trolleys',
    titleEn: 'Bags & Trolleys',
    titleHi: 'बैग्स और ट्रॉली',
    categoryId: 'LUGGAGE_BAGS',
    keywords: ['trolley', 'luggage', 'suitcase', 'laptop backpack', 'duffle bag', 'duffel bag', 'mokobara', 'safari', 'samsonite'],
    excludeKeywords: ['garbage', 'trash', 'dustbin', 'saree', 'storage', 'laundry', 'polybag'],
    minPrice: 400,
    fallbackBadgePct: 70,
  },
  {
    id: 'washing-machines',
    titleEn: 'Washing Machines',
    titleHi: 'वॉशिंग मशीन',
    categoryId: 'TVS_APPLIANCES',
    keywords: ['washing machine', 'front load', 'top load', 'semi automatic'],
    excludeKeywords: ['cleaner', 'descaling', 'liquid', 'cover', 'stand', 'pipe', 'tablet'],
    minPrice: 6000,
    fallbackBadgePct: 40,
  },
  {
    id: 'laptops',
    titleEn: 'Laptops',
    titleHi: 'लैपटॉप्स',
    categoryId: 'LAPTOPS_COMPUTERS',
    keywords: ['laptop', 'macbook', 'notebook', 'ideapad', 'vivobook', 'thinkpad'],
    excludeKeywords: ['cleaning', 'cleaner', 'brush', 'stand', 'tabletop', 'sleeve', 'bag', 'kit', 'cooling pad'],
    minPrice: 15000,
    fallbackBadgePct: 35,
  },
  {
    id: 'refrigerators',
    titleEn: 'Refrigerators',
    titleHi: 'रेफ्रिजरेटर',
    categoryId: 'TVS_APPLIANCES',
    keywords: ['refrigerator', 'double door', 'single door', 'direct cool', 'frost free'],
    excludeKeywords: ['storage', 'container', 'box', 'tray', 'mat', 'cover', 'stand', 'organizer'],
    minPrice: 8000,
    fallbackBadgePct: 35,
  },
  {
    id: 'smart-watches',
    titleEn: 'Smart Watches',
    titleHi: 'स्मार्टवॉच',
    categoryId: 'SMART_HOME_WATCHES',
    keywords: ['smartwatch', 'smart watch'],
    excludeKeywords: ['earbuds', 'analog', 'roller', 'cleaner', 'strap', 'cable', 'glass', 'smartphone', '5g', 'tablet'],
    minPrice: 800,
    fallbackBadgePct: 75,
  },
  {
    id: 'smart-tvs',
    titleEn: 'Smart TVs & Appliances',
    titleHi: 'स्मार्ट टीवी और उपकरण',
    categoryId: 'TVS_APPLIANCES',
    keywords: ['smart tv', '4k', 'qled', 'google tv', 'air conditioner', 'split ac'],
    excludeKeywords: ['cleaner', 'dumbbell', 'remote', 'stand', 'mount', 'cable'],
    minPrice: 7000,
    fallbackBadgePct: 45,
  },
  {
    id: 'home-kitchen',
    titleEn: 'Home & Kitchen',
    titleHi: 'होम और किचन',
    categoryId: 'HOME_KITCHEN',
    keywords: ['air fryer', 'mixer grinder', 'cookware', 'pressure cooker', 'electric kettle', 'induction', 'knife set'],
    excludeKeywords: ['hook', 'garbage', 'mobile holder', 'tap'],
    minPrice: 250,
    fallbackBadgePct: 55,
  },
];

export function HomeCollectionContainers({ deals }: HomeCollectionContainersProps) {
  const { language } = useLanguage();

  const getProxiedImageUrl = (url?: string) => {
    if (!url) return '';
    if (url.startsWith('https://m.media-amazon.com/')) {
      return `/api/image-proxy?url=${encodeURIComponent(url)}`;
    }
    return url;
  };

  const formatINR = (num: number) => '₹' + Math.round(num).toLocaleString('en-IN');

  const populatedCollections = useMemo(() => {
    return COLLECTIONS.map((cfg) => {
      const keywordMatches = deals.filter((d) => {
        if (!d.imageUrl) return false;
        if (cfg.minPrice && d.currentPrice < cfg.minPrice) return false;
        const lower = d.title.toLowerCase();
        if (cfg.excludeKeywords?.some((ex) => lower.includes(ex))) return false;
        return cfg.keywords.some((kw) => lower.includes(kw));
      });

      const categoryFallback = deals.filter((d) => {
        if (!d.imageUrl || d.category !== cfg.categoryId) return false;
        if (cfg.minPrice && d.currentPrice < cfg.minPrice) return false;
        const lower = d.title.toLowerCase();
        if (cfg.excludeKeywords?.some((ex) => lower.includes(ex))) return false;
        return true;
      });

      const combined = [...keywordMatches, ...categoryFallback];

      const seenIds = new Set<string>();
      const seenTitles = new Set<string>();
      const products: DealItem[] = [];
      for (const item of combined) {
        const tk = item.title.toLowerCase().slice(0, 32);
        if (!seenIds.has(item.id) && !seenTitles.has(tk)) {
          seenIds.add(item.id);
          seenTitles.add(tk);
          products.push(item);
          if (products.length >= 5) break;
        }
      }

      const maxDiscount =
        products.length > 0
          ? Math.max(...products.map((p) => p.discountPercentage || 0), cfg.fallbackBadgePct)
          : cfg.fallbackBadgePct;

      return { ...cfg, products, maxDiscount };
    });
  }, [deals]);

  return (
    <section aria-label="Featured Category Collections" className="space-y-6 mb-12">
      {populatedCollections.map((col) => (
        <div
          key={col.id}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-50/85 via-teal-50/45 to-green-50/70 dark:from-emerald-950/35 dark:via-stone-900/90 dark:to-emerald-950/20 border border-emerald-200/80 dark:border-emerald-800/40 p-4 sm:p-6 shadow-vault"
        >
          {/* Minimal Top-Right DropVault Watermark */}
          <div
            aria-hidden="true"
            className="pointer-events-none select-none absolute top-4 right-5 flex items-center gap-1.5 text-emerald-900/[0.07] dark:text-emerald-200/[0.06]"
          >
            <Zap className="w-7 h-7 fill-current" />
            <span className="font-black tracking-tight text-xl">DropVault</span>
          </div>

          {/* Container Header */}
          <div className="relative z-10 mb-5">
            <div className="flex flex-wrap items-center gap-3 pr-28">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-sm sm:text-base font-extrabold tracking-tight bg-gradient-to-r from-emerald-700 via-emerald-600 to-teal-600 text-white shadow-sm shadow-emerald-700/20 ring-1 ring-emerald-400/30">
                <Tag className="w-4 h-4 text-emerald-200 shrink-0" />
                <span>{language === 'hi' ? `${col.maxDiscount}% तक छूट` : `Up to ${col.maxDiscount}% Off`}</span>
              </span>
              <h3 className="text-xl sm:text-2xl font-black tracking-tight text-stone-950 dark:text-white">
                {language === 'hi' ? col.titleHi : col.titleEn}
              </h3>
            </div>

            {/* Designer Trust Pill Bar: Top Brands • Top Drops • Top Savings */}
            <div className="mt-3 inline-flex flex-wrap items-center gap-2 sm:gap-3 px-3.5 py-1.5 rounded-2xl bg-white/85 dark:bg-stone-950/60 border border-emerald-200/80 dark:border-emerald-800/50 shadow-2xs backdrop-blur-xs">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-800 dark:text-stone-200">
                <span className="w-5 h-5 rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 flex items-center justify-center">
                  <Award className="w-3.5 h-3.5" />
                </span>
                <span>{language === 'hi' ? 'टॉप ब्रांड्स' : 'Top Brands'}</span>
              </span>

              <span className="w-1 h-1 rounded-full bg-emerald-400/70" />

              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-800 dark:text-stone-200">
                <span className="w-5 h-5 rounded-lg bg-orange-500/15 text-orange-600 dark:text-orange-400 flex items-center justify-center">
                  <Flame className="w-3.5 h-3.5" />
                </span>
                <span>{language === 'hi' ? 'टॉप ड्रॉप्स' : 'Top Drops'}</span>
              </span>

              <span className="w-1 h-1 rounded-full bg-emerald-400/70" />

              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-800 dark:text-stone-200">
                <span className="w-5 h-5 rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                  <BadgePercent className="w-3.5 h-3.5" />
                </span>
                <span>{language === 'hi' ? 'टॉप बचत' : 'Top Savings'}</span>
              </span>
            </div>
          </div>

          {/* 5 Product Cards */}
          <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {col.products.map((prod) => (
              <Link
                key={prod.id}
                href={`/deals?category=${encodeURIComponent(col.categoryId)}&q=${encodeURIComponent(col.keywords[0])}`}
                className="group rounded-2xl bg-white/95 dark:bg-stone-950/80 border border-emerald-100 dark:border-stone-800/90 p-3 flex flex-col justify-between shadow-2xs hover:shadow-md hover:-translate-y-0.5 hover:border-emerald-400/60 transition-all"
              >
                <div>
                  <div className="relative aspect-square w-full rounded-xl bg-white p-2 overflow-hidden mb-2.5 border border-stone-100">
                    <img
                      src={getProxiedImageUrl(prod.imageUrl)}
                      alt={prod.title}
                      className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                    />
                    {prod.discountPercentage > 0 && (
                      <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-md text-[10px] font-mono font-extrabold bg-emerald-600 text-white">
                        -{prod.discountPercentage}%
                      </span>
                    )}
                  </div>

                  <p className="text-xs font-semibold text-stone-800 dark:text-stone-200 line-clamp-2 leading-snug">
                    {prod.title}
                  </p>
                </div>

                <div className="mt-2.5 pt-2 border-t border-stone-100 dark:border-stone-800/80 flex items-center justify-between gap-1">
                  <div className="flex items-baseline gap-1.5 min-w-0">
                    <span className="text-sm font-black font-mono text-stone-950 dark:text-white">
                      {formatINR(prod.currentPrice)}
                    </span>
                    {prod.originalPrice > prod.currentPrice && (
                      <span className="text-[10px] font-mono line-through text-stone-400 truncate">
                        {formatINR(prod.originalPrice)}
                      </span>
                    )}
                  </div>
                  {prod.rating ? (
                    <span className="inline-flex items-center gap-0.5 text-[10px] font-mono font-bold text-amber-600 dark:text-amber-400 shrink-0">
                      <Star className="w-2.5 h-2.5 fill-current" />
                      {prod.rating.toFixed(1)}
                    </span>
                  ) : null}
                </div>
              </Link>
            ))}
          </div>

          {/* Bottom View All CTA */}
          <div className="relative z-10 mt-4 flex justify-end">
            <Link
              href={`/deals?category=${encodeURIComponent(col.categoryId)}&q=${encodeURIComponent(col.keywords[0])}`}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white text-xs font-bold shadow-xs transition"
            >
              <span>{language === 'hi' ? 'सभी देखें' : 'View All'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      ))}
    </section>
  );
}

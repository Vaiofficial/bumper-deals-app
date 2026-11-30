'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronDown, ChevronUp, Sparkles, Flame, ShieldCheck, CreditCard } from 'lucide-react';
import { CategoryId, DealItem } from '@/types/deal';
import { useLanguage } from '@/context/LanguageContext';

interface HomeCategoryShowcaseProps {
  deals: DealItem[];
}

interface CategoryShowcaseConfig {
  id: string;
  titleEn: string;
  titleHi: string;
  categoryId: CategoryId;
  keywords: string[];
  bgClass: string;
  accentClass: string;
}

const SHOWCASE_CATEGORIES: CategoryShowcaseConfig[] = [
  {
    id: 'smartphones',
    titleEn: 'Smartphones & Gadgets',
    titleHi: 'स्मार्टफोन और 5G',
    categoryId: 'MOBILES',
    keywords: ['smartphone', '5g', 'mobile', 'iphone', 'galaxy', 'redmi', 'oneplus'],
    bgClass: 'bg-sky-50/80 dark:bg-sky-950/25 border-sky-200/70 dark:border-sky-800/40',
    accentClass: 'text-sky-700 dark:text-sky-300',
  },
  {
    id: 'shoes',
    titleEn: 'Shoes & Sneakers',
    titleHi: 'जूते और स्नीकर्स',
    categoryId: 'FASHION',
    keywords: ['shoe', 'sneaker', 'running', 'puma', 'adidas', 'nike', 'campus', 'crocs'],
    bgClass: 'bg-rose-50/80 dark:bg-rose-950/25 border-rose-200/70 dark:border-rose-800/40',
    accentClass: 'text-rose-700 dark:text-rose-300',
  },
  {
    id: 'moisturizer',
    titleEn: 'Face Moisturizer',
    titleHi: 'फेस मॉइस्चराइज़र',
    categoryId: 'BEAUTY_GROOMING',
    keywords: ['moisturizer', 'cream', 'lotion', 'serum', 'hydrating', 'sunscreen'],
    bgClass: 'bg-amber-50/80 dark:bg-amber-950/25 border-amber-200/70 dark:border-amber-800/40',
    accentClass: 'text-amber-700 dark:text-amber-300',
  },
  {
    id: 'deodorant',
    titleEn: 'Deodorants & Perfumes',
    titleHi: 'डिओडोरेंट और परफ्यूम',
    categoryId: 'BEAUTY_GROOMING',
    keywords: ['deodorant', 'perfume', 'fragrance', 'body spray', 'edp', 'cologne'],
    bgClass: 'bg-violet-50/80 dark:bg-violet-950/25 border-violet-200/70 dark:border-violet-800/40',
    accentClass: 'text-violet-700 dark:text-violet-300',
  },
  {
    id: 'furniture',
    titleEn: 'Furniture & Home',
    titleHi: 'फर्नीचर और होम',
    categoryId: 'HOME_KITCHEN',
    keywords: ['chair', 'table', 'rack', 'shelf', 'furniture', 'desk', 'organizer', 'storage'],
    bgClass: 'bg-emerald-50/80 dark:bg-emerald-950/25 border-emerald-200/70 dark:border-emerald-800/40',
    accentClass: 'text-emerald-700 dark:text-emerald-300',
  },
  {
    id: 'tiffin',
    titleEn: 'Tiffin Boxes & Flasks',
    titleHi: 'टिफिन बॉक्स और फ्लास्क',
    categoryId: 'HOME_KITCHEN',
    keywords: ['tiffin', 'lunch box', 'bottle', 'flask', 'milton', 'cello', 'container'],
    bgClass: 'bg-teal-50/80 dark:bg-teal-950/25 border-teal-200/70 dark:border-teal-800/40',
    accentClass: 'text-teal-700 dark:text-teal-300',
  },
  {
    id: 'facewash',
    titleEn: 'Face Wash & Cleansers',
    titleHi: 'फेस वॉश और स्किनकेयर',
    categoryId: 'BEAUTY_GROOMING',
    keywords: ['face wash', 'facewash', 'cleanser', 'scrub', 'garnier', 'nivea', 'cetaphil'],
    bgClass: 'bg-cyan-50/80 dark:bg-cyan-950/25 border-cyan-200/70 dark:border-cyan-800/40',
    accentClass: 'text-cyan-700 dark:text-cyan-300',
  },
  {
    id: 'shampoo',
    titleEn: 'Shampoo & Haircare',
    titleHi: 'शैंपू और हेयरकेयर',
    categoryId: 'BEAUTY_GROOMING',
    keywords: ['shampoo', 'conditioner', 'hair oil', 'hair', 'loreal', 'dove'],
    bgClass: 'bg-purple-50/80 dark:bg-purple-950/25 border-purple-200/70 dark:border-purple-800/40',
    accentClass: 'text-purple-700 dark:text-purple-300',
  },
  {
    id: 'brushes',
    titleEn: 'Brushes & Grooming',
    titleHi: 'ब्रश और ग्रूमिंग',
    categoryId: 'BEAUTY_GROOMING',
    keywords: ['brush', 'toothbrush', 'trimmer', 'grooming', 'shaver', 'oral'],
    bgClass: 'bg-indigo-50/80 dark:bg-indigo-950/25 border-indigo-200/70 dark:border-indigo-800/40',
    accentClass: 'text-indigo-700 dark:text-indigo-300',
  },
  {
    id: 'soaps',
    titleEn: 'Soaps & Body Wash',
    titleHi: 'साबुन और बॉडी वॉश',
    categoryId: 'BEAUTY_GROOMING',
    keywords: ['soap', 'body wash', 'shower gel', 'bath', 'pears', 'dettol'],
    bgClass: 'bg-pink-50/80 dark:bg-pink-950/25 border-pink-200/70 dark:border-pink-800/40',
    accentClass: 'text-pink-700 dark:text-pink-300',
  },
  {
    id: 'detergent',
    titleEn: 'Detergents & Laundry',
    titleHi: 'डिटर्जेंट और लॉन्ड्री',
    categoryId: 'GROCERY',
    keywords: ['detergent', 'liquid', 'washing', 'surf', 'ariel', 'tide', 'laundry', 'clean'],
    bgClass: 'bg-blue-50/80 dark:bg-blue-950/25 border-blue-200/70 dark:border-blue-800/40',
    accentClass: 'text-blue-700 dark:text-blue-300',
  },
  {
    id: 'laptops',
    titleEn: 'Laptops & Tablets',
    titleHi: 'लैपटॉप और टैबलेट',
    categoryId: 'LAPTOPS_COMPUTERS',
    keywords: ['laptop', 'macbook', 'tablet', 'ipad', 'lenovo', 'hp', 'dell', 'asus'],
    bgClass: 'bg-orange-50/75 dark:bg-orange-950/25 border-orange-200/70 dark:border-orange-800/40',
    accentClass: 'text-orange-700 dark:text-orange-300',
  },
  {
    id: 'audio',
    titleEn: 'Audio & Earbuds',
    titleHi: 'ऑडियो और ईयरबड्स',
    categoryId: 'AUDIO_HEADPHONES',
    keywords: ['earbuds', 'headphone', 'speaker', 'sony', 'boat', 'jbl', 'anc'],
    bgClass: 'bg-fuchsia-50/75 dark:bg-fuchsia-950/25 border-fuchsia-200/70 dark:border-fuchsia-800/40',
    accentClass: 'text-fuchsia-700 dark:text-fuchsia-300',
  },
  {
    id: 'smartwatches',
    titleEn: 'Smartwatches',
    titleHi: 'स्मार्टवॉच',
    categoryId: 'SMART_HOME_WATCHES',
    keywords: ['smartwatch', 'watch', 'titan', 'noise', 'fire-boltt', 'amazfit'],
    bgClass: 'bg-lime-50/75 dark:bg-lime-950/25 border-lime-200/70 dark:border-lime-800/40',
    accentClass: 'text-lime-700 dark:text-lime-300',
  },
  {
    id: 'luggage',
    titleEn: 'Luggage & Backpacks',
    titleHi: 'लगेज और बैकपैक',
    categoryId: 'LUGGAGE_BAGS',
    keywords: ['trolley', 'backpack', 'luggage', 'bag', 'mokobara', 'safari', 'american tourister'],
    bgClass: 'bg-stone-100/90 dark:bg-stone-900/80 border-stone-200/80 dark:border-stone-800',
    accentClass: 'text-stone-700 dark:text-stone-300',
  },
  {
    id: 'fitness',
    titleEn: 'Fitness & Gym',
    titleHi: 'फिटनेस और जिम',
    categoryId: 'SPORTS_FITNESS',
    keywords: ['dumbbell', 'yoga', 'gym', 'fitness', 'protein', 'skipping'],
    bgClass: 'bg-teal-50/75 dark:bg-teal-950/25 border-teal-200/70 dark:border-teal-800/40',
    accentClass: 'text-teal-700 dark:text-teal-300',
  },
];

const QUICK_NAV_FILTERS = [
  { id: 'all', labelEn: 'All Deals', labelHi: 'सभी डील्स', icon: Sparkles },
  { id: 'under-999', labelEn: 'Under ₹999', labelHi: '₹999 से कम' },
  { id: 'under-2999', labelEn: 'Under ₹2,999', labelHi: '₹2,999 से कम' },
  { id: 'lightning', labelEn: 'Lightning Drops', labelHi: 'लाइटनिंग डील्स', icon: Flame },
  { id: 'verified', labelEn: 'Verified Brands', labelHi: 'वेरिफाइड ब्रांड्स', icon: ShieldCheck },
  { id: 'loot', labelEn: '80%+ Glitches', labelHi: '80%+ ग्लिच' },
  { id: 'bank', labelEn: 'Card Offers', labelHi: 'कार्ड ऑफर्स', icon: CreditCard },
];

export function HomeCategoryShowcase({ deals }: HomeCategoryShowcaseProps) {
  const { language } = useLanguage();
  const [showMore, setShowMore] = useState(false);

  const getProxiedImageUrl = (url?: string) => {
    if (!url) return '';
    if (url.startsWith('https://m.media-amazon.com/')) {
      return `/api/image-proxy?url=${encodeURIComponent(url)}`;
    }
    return url;
  };

  const formatINR = (num: number) => '₹' + Math.round(num).toLocaleString('en-IN');

  // Pre-match 2 real deals per category card (keyword match first, fallback to categoryId)
  const cardsWithProducts = useMemo(() => {
    return SHOWCASE_CATEGORIES.map((cfg) => {
      const keywordMatches = deals.filter((d) => {
        const lower = d.title.toLowerCase();
        return cfg.keywords.some((kw) => lower.includes(kw));
      });

      const categoryFallback = deals.filter((d) => d.category === cfg.categoryId);
      const combined = [...keywordMatches, ...categoryFallback];

      // Deduplicate and take top 2 with images
      const seen = new Set<string>();
      const picked: DealItem[] = [];
      for (const item of combined) {
        if (!seen.has(item.id) && item.imageUrl) {
          seen.add(item.id);
          picked.push(item);
          if (picked.length >= 2) break;
        }
      }

      return { ...cfg, products: picked };
    });
  }, [deals]);

  const visibleCards = showMore ? cardsWithProducts : cardsWithProducts.slice(0, 12);

  return (
    <section aria-label="Curated Category Deals" className="mb-12">
      {/* Section Header */}
      <div className="text-center max-w-2xl mx-auto mb-6">
        <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-stone-950 dark:text-white">
          {language === 'hi'
            ? 'चुनिंदा डील्स, बड़ी बचत'
            : 'Curated Drops, Bigger Savings'}
        </h2>
        <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 mt-1.5">
          {language === 'hi'
            ? 'रोज़मर्रा के ज़रूरी सामान, टेक और लाइफस्टाइल पर चुनिंदा ऑफर्स'
            : 'Hand-picked steals across everyday essentials, tech & lifestyle'}
        </p>
      </div>

      {/* Filter Pills (all navigate directly to /deals) */}
      <div className="flex items-center justify-start sm:justify-center gap-2 overflow-x-auto pb-3 mb-6 no-scrollbar">
        {QUICK_NAV_FILTERS.map((f) => {
          const Icon = f.icon;
          const href = f.id === 'all' ? '/deals' : `/deals?intent=${encodeURIComponent(f.id)}`;
          return (
            <Link
              key={f.id}
              href={href}
              className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white dark:bg-stone-900 hover:bg-stone-950 hover:text-white dark:hover:bg-white dark:hover:text-stone-950 text-stone-700 dark:text-stone-300 border border-stone-200/90 dark:border-stone-800 transition-all shadow-2xs"
            >
              {Icon && <Icon className="w-3.5 h-3.5 text-orange-500" />}
              <span>{language === 'hi' ? f.labelHi : f.labelEn}</span>
            </Link>
          );
        })}
      </div>

      {/* 12+ Calm Pastel Category Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {visibleCards.map((card) => (
          <div
            key={card.id}
            className={`rounded-3xl border p-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-vault-hover flex flex-col justify-between ${card.bgClass}`}
          >
            {/* Card Header */}
            <div className="flex items-center justify-between gap-2 mb-3">
              <h3 className="font-extrabold text-sm text-stone-900 dark:text-white truncate">
                {language === 'hi' ? card.titleHi : card.titleEn}
              </h3>
              <Link
                href={`/deals?category=${encodeURIComponent(card.categoryId)}`}
                className={`text-[11px] font-bold inline-flex items-center gap-0.5 hover:underline shrink-0 ${card.accentClass}`}
              >
                <span>{language === 'hi' ? 'सभी देखें' : 'View all'}</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>

            {/* 2 Product Mini-Cards */}
            <div className="grid grid-cols-2 gap-2.5">
              {card.products.length > 0 ? (
                card.products.map((prod) => (
                  <Link
                    key={prod.id}
                    href={`/deals?category=${encodeURIComponent(card.categoryId)}`}
                    className="group rounded-2xl bg-white/90 dark:bg-stone-950/75 border border-white dark:border-stone-800/80 p-2.5 flex flex-col justify-between shadow-2xs hover:shadow-sm transition"
                  >
                    <div className="relative aspect-square w-full rounded-xl bg-white p-1.5 overflow-hidden mb-2">
                      <img
                        src={getProxiedImageUrl(prod.imageUrl)}
                        alt={prod.title}
                        className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                      />
                      <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded-md text-[9px] font-mono font-extrabold bg-emerald-600 text-white">
                        -{prod.discountPercentage}%
                      </span>
                    </div>
                    <div>
                      <p className="text-[11px] font-medium text-stone-700 dark:text-stone-300 line-clamp-1">
                        {prod.title}
                      </p>
                      <div className="flex items-baseline gap-1.5 mt-0.5">
                        <span className="text-xs font-black font-mono text-stone-950 dark:text-white">
                          {formatINR(prod.currentPrice)}
                        </span>
                        {prod.originalPrice > prod.currentPrice && (
                          <span className="text-[10px] font-mono line-through text-stone-400">
                            {formatINR(prod.originalPrice)}
                          </span>
                        )}
                      </div>
                    </div>
                  </Link>
                ))
              ) : (
                <div className="col-span-2 py-8 text-center text-xs text-stone-400">
                  {language === 'hi' ? 'डील्स लोड हो रही हैं...' : 'Curating top deals...'}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Bottom Controls: View More + View All Deals */}
      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => setShowMore((prev) => !prev)}
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-xs font-bold text-stone-800 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition shadow-2xs"
        >
          <span>
            {showMore
              ? language === 'hi'
                ? 'कम दिखाएं'
                : 'Show Less'
              : language === 'hi'
              ? 'और श्रेणियां देखें'
              : 'View More Categories'}
          </span>
          {showMore ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        <Link
          href="/deals"
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-2xl bg-stone-950 hover:bg-stone-800 dark:bg-white dark:hover:bg-stone-200 text-white dark:text-stone-950 text-xs font-extrabold shadow-md transition"
        >
          <span>{language === 'hi' ? 'सभी लाइव डील्स देखें' : 'View All Deals'}</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </section>
  );
}

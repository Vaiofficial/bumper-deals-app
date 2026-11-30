'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';

type BrandTabId = 'ALL' | 'TECH' | 'COMPUTING_AUDIO' | 'APPLIANCES' | 'FASHION_TRAVEL' | 'HOME_KITCHEN';

interface BrandItem {
  name: string;
  domain: string;
  category: Exclude<BrandTabId, 'ALL'>;
}

const BRANDS: BrandItem[] = [
  // Mobiles & Tech
  { name: 'Apple', domain: 'apple.com', category: 'TECH' },
  { name: 'Samsung', domain: 'samsung.com', category: 'TECH' },
  { name: 'OnePlus', domain: 'oneplus.in', category: 'TECH' },
  { name: 'Xiaomi', domain: 'mi.com', category: 'TECH' },
  { name: 'Realme', domain: 'realme.com', category: 'TECH' },
  { name: 'Motorola', domain: 'motorola.in', category: 'TECH' },
  { name: 'Nothing', domain: 'nothing.tech', category: 'TECH' },
  { name: 'iQOO', domain: 'iqoo.com', category: 'TECH' },

  // Laptops & Audio
  { name: 'Dell', domain: 'dell.com', category: 'COMPUTING_AUDIO' },
  { name: 'HP', domain: 'hp.com', category: 'COMPUTING_AUDIO' },
  { name: 'Lenovo', domain: 'lenovo.com', category: 'COMPUTING_AUDIO' },
  { name: 'ASUS', domain: 'asus.com', category: 'COMPUTING_AUDIO' },
  { name: 'Sony', domain: 'sony.co.in', category: 'COMPUTING_AUDIO' },
  { name: 'JBL', domain: 'jbl.com', category: 'COMPUTING_AUDIO' },
  { name: 'boAt', domain: 'boat-lifestyle.com', category: 'COMPUTING_AUDIO' },
  { name: 'Bose', domain: 'bose.com', category: 'COMPUTING_AUDIO' },
  { name: 'Sennheiser', domain: 'sennheiser.com', category: 'COMPUTING_AUDIO' },
  { name: 'Logitech', domain: 'logitech.com', category: 'COMPUTING_AUDIO' },

  // TVs & Appliances
  { name: 'LG', domain: 'lg.com', category: 'APPLIANCES' },
  { name: 'Whirlpool', domain: 'whirlpoolindia.com', category: 'APPLIANCES' },
  { name: 'Bosch', domain: 'bosch-home.in', category: 'APPLIANCES' },
  { name: 'Haier', domain: 'haier.com', category: 'APPLIANCES' },
  { name: 'Daikin', domain: 'daikinindia.com', category: 'APPLIANCES' },
  { name: 'Voltas', domain: 'voltas.com', category: 'APPLIANCES' },
  { name: 'TCL', domain: 'tcl.com', category: 'APPLIANCES' },
  { name: 'Panasonic', domain: 'panasonic.com', category: 'APPLIANCES' },

  // Fashion & Luggage
  { name: 'Nike', domain: 'nike.com', category: 'FASHION_TRAVEL' },
  { name: 'Adidas', domain: 'adidas.co.in', category: 'FASHION_TRAVEL' },
  { name: 'Puma', domain: 'puma.com', category: 'FASHION_TRAVEL' },
  { name: 'Crocs', domain: 'crocs.in', category: 'FASHION_TRAVEL' },
  { name: 'Mokobara', domain: 'mokobara.com', category: 'FASHION_TRAVEL' },
  { name: 'Samsonite', domain: 'samsonite.in', category: 'FASHION_TRAVEL' },
  { name: 'American Tourister', domain: 'americantourister.in', category: 'FASHION_TRAVEL' },
  { name: 'Titan', domain: 'titan.co.in', category: 'FASHION_TRAVEL' },
  { name: 'Fossil', domain: 'fossil.com', category: 'FASHION_TRAVEL' },

  // Home & Kitchen
  { name: 'Dyson', domain: 'dyson.in', category: 'HOME_KITCHEN' },
  { name: 'Philips', domain: 'philips.co.in', category: 'HOME_KITCHEN' },
  { name: 'Prestige', domain: 'ttkprestige.com', category: 'HOME_KITCHEN' },
  { name: 'Milton', domain: 'milton.in', category: 'HOME_KITCHEN' },
  { name: 'Cello', domain: 'celloworld.com', category: 'HOME_KITCHEN' },
  { name: 'Havells', domain: 'havells.com', category: 'HOME_KITCHEN' },
  { name: 'Wonderchef', domain: 'wonderchef.com', category: 'HOME_KITCHEN' },
  { name: 'Crompton', domain: 'crompton.co.in', category: 'HOME_KITCHEN' },
];

const BRAND_TABS: { id: BrandTabId; labelEn: string; labelHi: string }[] = [
  { id: 'ALL', labelEn: 'All Top Brands', labelHi: 'सभी टॉप ब्रांड्स' },
  { id: 'TECH', labelEn: 'Mobiles & Tech', labelHi: 'मोबाइल और टेक' },
  { id: 'COMPUTING_AUDIO', labelEn: 'Laptops & Audio', labelHi: 'लैपटॉप और ऑडियो' },
  { id: 'APPLIANCES', labelEn: 'TVs & Appliances', labelHi: 'टीवी और उपकरण' },
  { id: 'FASHION_TRAVEL', labelEn: 'Fashion & Luggage', labelHi: 'फैशन और लगेज' },
  { id: 'HOME_KITCHEN', labelEn: 'Home & Kitchen', labelHi: 'होम और किचन' },
];

function BrandPill({ brand }: { brand: BrandItem }) {
  const [imgErr, setImgErr] = useState(false);

  return (
    <Link
      href={`/deals?q=${encodeURIComponent(brand.name)}`}
      className="group shrink-0 inline-flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-white dark:bg-stone-950/90 border border-stone-200/90 dark:border-stone-800 shadow-2xs hover:shadow-md hover:border-emerald-500/50 hover:-translate-y-0.5 transition-all"
    >
      <div className="w-7 h-7 rounded-xl bg-white border border-stone-200/80 flex items-center justify-center p-1 shrink-0 overflow-hidden">
        {!imgErr ? (
          <img
            src={`https://www.google.com/s2/favicons?domain=${encodeURIComponent(brand.domain)}&sz=64`}
            alt={brand.name}
            className="w-5 h-5 object-contain"
            onError={() => setImgErr(true)}
          />
        ) : (
          <span className="text-[10px] font-mono font-black text-stone-700">
            {brand.name.slice(0, 2).toUpperCase()}
          </span>
        )}
      </div>
      <span className="text-xs sm:text-sm font-bold text-stone-800 dark:text-stone-100 group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors whitespace-nowrap">
        {brand.name}
      </span>
    </Link>
  );
}

export function HomeBrandsMarquee() {
  const { language } = useLanguage();
  const [activeTab, setActiveTab] = useState<BrandTabId>('ALL');
  const [isPaused, setIsPaused] = useState(false);

  const rows = useMemo(() => {
    const filtered = activeTab === 'ALL' ? BRANDS : BRANDS.filter((b) => b.category === activeTab);
    // Ensure enough items per row for seamless infinite scroll
    const row1: BrandItem[] = [];
    const row2: BrandItem[] = [];
    const row3: BrandItem[] = [];

    filtered.forEach((b, idx) => {
      if (idx % 3 === 0) row1.push(b);
      else if (idx % 3 === 1) row2.push(b);
      else row3.push(b);
    });

    const padRow = (arr: BrandItem[]) => {
      if (arr.length === 0) return filtered;
      let out = [...arr];
      while (out.length < 8) {
        out = [...out, ...arr];
      }
      return out;
    };

    return [padRow(row1), padRow(row2), padRow(row3)];
  }, [activeTab]);

  return (
    <section
      aria-label="Top Brands Connected"
      className="relative overflow-hidden py-8 mb-12"
    >
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto mb-7">
        <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-stone-950 dark:text-white leading-tight">
          {language === 'hi' ? (
            <>
              <span className="bg-gradient-to-r from-emerald-600 via-teal-500 to-orange-500 dark:from-emerald-400 dark:via-teal-300 dark:to-orange-400 bg-clip-text text-transparent">
                सभी टॉप ब्रांड्स
              </span>
              , एक ही प्लेटफॉर्म पर
            </>
          ) : (
            <>
              <span className="bg-gradient-to-r from-emerald-600 via-teal-500 to-orange-500 dark:from-emerald-400 dark:via-teal-300 dark:to-orange-400 bg-clip-text text-transparent">
                All Top Brands
              </span>{' '}
              Connected in One Place
            </>
          )}
        </h2>
        <div className="w-16 h-1 rounded-full bg-gradient-to-r from-emerald-500 via-teal-400 to-orange-500 mx-auto mt-3" />
        <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 mt-3">
          {language === 'hi'
            ? 'भारत के पसंदीदा टेक, फैशन और होम ब्रांड्स पर रियल-टाइम प्राइस ड्रॉप्स — किसी भी ब्रांड पर क्लिक करें।'
            : "Click any brand to explore live verified drops across India's most-trusted labels."}
        </p>
      </div>

      {/* Category Tabs */}
      <div className="flex items-center justify-start sm:justify-center gap-2 overflow-x-auto pb-4 mb-5 no-scrollbar">
        {BRAND_TABS.map((tab) => {
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`shrink-0 px-4 py-2 rounded-full text-xs font-bold transition-all ${
                isSelected
                  ? 'bg-stone-950 dark:bg-white text-white dark:text-stone-950 shadow-sm'
                  : 'bg-white dark:bg-stone-950/70 text-stone-600 dark:text-stone-300 border border-stone-200 dark:border-stone-800 hover:border-stone-400'
              }`}
            >
              {language === 'hi' ? tab.labelHi : tab.labelEn}
            </button>
          );
        })}
      </div>

      {/* 3 Animated Moving Brand Logo Rows */}
      <style>{`
        @keyframes dv-marquee-left {
          0% { transform: translate3d(0%, 0, 0); }
          100% { transform: translate3d(-50%, 0, 0); }
        }
        @keyframes dv-marquee-right {
          0% { transform: translate3d(-50%, 0, 0); }
          100% { transform: translate3d(0%, 0, 0); }
        }
      `}</style>
      <div
        className="relative space-y-3.5 overflow-hidden"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        {/* Soft left & right fade masks */}
        <div className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-20 bg-gradient-to-r from-stone-50 dark:from-[#090D16] to-transparent z-10" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-20 bg-gradient-to-l from-stone-50 dark:from-[#090D16] to-transparent z-10" />

        {/* Row 1 -> Left */}
        <div
          className="flex w-max gap-3"
          style={{
            animation: 'dv-marquee-left 28s linear infinite',
            animationPlayState: isPaused ? 'paused' : 'running',
            willChange: 'transform',
          }}
        >
          {[...rows[0], ...rows[0]].map((brand, idx) => (
            <BrandPill key={`r1-${brand.name}-${idx}`} brand={brand} />
          ))}
        </div>

        {/* Row 2 -> Right */}
        <div
          className="flex w-max gap-3"
          style={{
            animation: 'dv-marquee-right 30s linear infinite',
            animationPlayState: isPaused ? 'paused' : 'running',
            willChange: 'transform',
          }}
        >
          {[...rows[1], ...rows[1]].map((brand, idx) => (
            <BrandPill key={`r2-${brand.name}-${idx}`} brand={brand} />
          ))}
        </div>

        {/* Row 3 -> Left Slow */}
        <div
          className="flex w-max gap-3"
          style={{
            animation: 'dv-marquee-left 36s linear infinite',
            animationPlayState: isPaused ? 'paused' : 'running',
            willChange: 'transform',
          }}
        >
          {[...rows[2], ...rows[2]].map((brand, idx) => (
            <BrandPill key={`r3-${brand.name}-${idx}`} brand={brand} />
          ))}
        </div>
      </div>
    </section>
  );
}

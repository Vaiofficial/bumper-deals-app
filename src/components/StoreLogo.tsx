'use client';

import React, { useState } from 'react';

interface StoreLogoProps {
  store: string;
  url?: string;
  size?: 'sm' | 'md' | 'lg';
}

const STORE_DOMAIN_MAP: { match: string; domain: string; bg: string; abbr: string }[] = [
  { match: 'amazon', domain: 'amazon.in', bg: 'bg-amber-500 text-stone-950', abbr: 'a' },
  { match: 'flipkart', domain: 'flipkart.com', bg: 'bg-blue-600 text-white', abbr: 'F' },
  { match: 'croma', domain: 'croma.com', bg: 'bg-teal-600 text-white', abbr: 'C' },
  { match: 'reliance', domain: 'reliancedigital.in', bg: 'bg-red-600 text-white', abbr: 'RD' },
  { match: 'tatacliq', domain: 'tatacliq.com', bg: 'bg-rose-600 text-white', abbr: 'TC' },
  { match: 'tata cliq', domain: 'tatacliq.com', bg: 'bg-rose-600 text-white', abbr: 'TC' },
  { match: 'vijay', domain: 'vijaysales.com', bg: 'bg-red-700 text-white', abbr: 'VS' },
  { match: 'jiomart', domain: 'jiomart.com', bg: 'bg-sky-600 text-white', abbr: 'JM' },
  { match: 'myntra', domain: 'myntra.com', bg: 'bg-pink-600 text-white', abbr: 'M' },
  { match: 'ajio', domain: 'ajio.com', bg: 'bg-stone-900 text-white', abbr: 'AJ' },
  { match: 'nykaa', domain: 'nykaa.com', bg: 'bg-pink-500 text-white', abbr: 'N' },
  { match: 'snapdeal', domain: 'snapdeal.com', bg: 'bg-rose-500 text-white', abbr: 'SD' },
  { match: 'apple', domain: 'apple.com', bg: 'bg-stone-900 text-white', abbr: 'A' },
  { match: 'samsung', domain: 'samsung.com', bg: 'bg-blue-700 text-white', abbr: 'S' },
  { match: 'meesho', domain: 'meesho.com', bg: 'bg-fuchsia-600 text-white', abbr: 'Me' },
  { match: 'shopclues', domain: 'shopclues.com', bg: 'bg-teal-500 text-white', abbr: 'SC' },
  { match: 'oneplus', domain: 'oneplus.in', bg: 'bg-red-600 text-white', abbr: '1+' },
  { match: 'xiaomi', domain: 'mi.com', bg: 'bg-orange-500 text-white', abbr: 'Mi' },
  { match: 'boat', domain: 'boat-lifestyle.com', bg: 'bg-red-600 text-white', abbr: 'b' },
  { match: 'lenovo', domain: 'lenovo.com', bg: 'bg-red-600 text-white', abbr: 'L' },
  { match: 'hp', domain: 'hp.com', bg: 'bg-sky-600 text-white', abbr: 'HP' },
  { match: 'dell', domain: 'dell.com', bg: 'bg-blue-600 text-white', abbr: 'D' },
  { match: 'decathlon', domain: 'decathlon.in', bg: 'bg-blue-600 text-white', abbr: 'De' },
  { match: 'firstcry', domain: 'firstcry.com', bg: 'bg-amber-500 text-stone-950', abbr: 'FC' },
  { match: 'swiggy', domain: 'swiggy.com', bg: 'bg-orange-500 text-white', abbr: 'Sw' },
  { match: 'zomato', domain: 'zomato.com', bg: 'bg-red-600 text-white', abbr: 'Z' },
  { match: 'domino', domain: 'dominos.co.in', bg: 'bg-blue-600 text-white', abbr: 'Do' },
  { match: 'bigbasket', domain: 'bigbasket.com', bg: 'bg-emerald-600 text-white', abbr: 'BB' },
  { match: 'makemytrip', domain: 'makemytrip.com', bg: 'bg-red-600 text-white', abbr: 'MMT' },
  { match: 'bookmyshow', domain: 'in.bookmyshow.com', bg: 'bg-rose-600 text-white', abbr: 'BMS' },
  { match: 'mamaearth', domain: 'mamaearth.in', bg: 'bg-lime-600 text-white', abbr: 'ME' },
  { match: 'noise', domain: 'gonoise.com', bg: 'bg-stone-900 text-white', abbr: 'N' },
  { match: 'puma', domain: 'in.puma.com', bg: 'bg-stone-950 text-white', abbr: 'P' },
];

export function resolveStoreDomain(store: string, url?: string): { domain: string; bg: string; abbr: string } {
  const lowerStore = store.toLowerCase();
  const mapped = STORE_DOMAIN_MAP.find((entry) => lowerStore.includes(entry.match));
  if (mapped) return mapped;

  if (url) {
    try {
      const host = new URL(url).hostname.replace(/^www\./, '');
      return {
        domain: host,
        bg: 'bg-stone-700 text-white',
        abbr: host.slice(0, 2).toUpperCase(),
      };
    } catch {
      // ignore invalid URL
    }
  }

  return {
    domain: '',
    bg: 'bg-stone-700 text-white',
    abbr: store.slice(0, 2).toUpperCase(),
  };
}

export function StoreLogo({ store, url, size = 'md' }: StoreLogoProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const info = resolveStoreDomain(store, url);

  const boxSize =
    size === 'sm' ? 'w-6 h-6 rounded-lg' : size === 'lg' ? 'w-9 h-9 rounded-xl' : 'w-8 h-8 rounded-xl';
  const imgSize = size === 'sm' ? 'w-4 h-4' : size === 'lg' ? 'w-6 h-6' : 'w-5 h-5';

  if (!info.domain || imgFailed) {
    return (
      <div
        className={`${boxSize} ${info.bg} flex items-center justify-center font-mono font-extrabold text-[10px] shrink-0 shadow-2xs`}
        title={store}
      >
        {info.abbr}
      </div>
    );
  }

  return (
    <div
      className={`${boxSize} bg-white border border-stone-200/90 dark:border-stone-700 flex items-center justify-center p-1 shrink-0 shadow-2xs overflow-hidden`}
      title={store}
    >
      <img
        src={`https://www.google.com/s2/favicons?domain=${encodeURIComponent(info.domain)}&sz=64`}
        alt={`${store} logo`}
        className={`${imgSize} object-contain`}
        onError={() => setImgFailed(true)}
      />
    </div>
  );
}

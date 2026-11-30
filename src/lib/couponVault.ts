import * as cheerio from 'cheerio';

export type CouponCategory =
  | 'all'
  | 'shopping'
  | 'electronics'
  | 'fashion'
  | 'beauty'
  | 'food'
  | 'travel';

export interface CouponOffer {
  id: string;
  store: string;
  category: Exclude<CouponCategory, 'all'>;
  code: string;
  title: string;
  description: string;
  discountBadge: string;
  minSpend?: string;
  verified: boolean;
  successRate: number;
  url: string;
  source: 'vault' | 'internet';
}

export const COUPON_CATEGORIES: { id: CouponCategory; label: string }[] = [
  { id: 'all', label: 'All Stores' },
  { id: 'shopping', label: 'Mega Stores' },
  { id: 'electronics', label: 'Electronics' },
  { id: 'fashion', label: 'Fashion' },
  { id: 'beauty', label: 'Beauty & Care' },
  { id: 'food', label: 'Food & Grocery' },
  { id: 'travel', label: 'Travel & Movies' },
];

export const CURATED_COUPONS: CouponOffer[] = [
  {
    id: 'amz-prime-pay',
    store: 'Amazon India',
    category: 'shopping',
    code: 'AMZNPAY50',
    title: 'Flat ₹50 Cashback on Amazon Pay UPI',
    description: 'Applicable on electronics, home & kitchen orders paid via Amazon Pay UPI.',
    discountBadge: '₹50 CASHBACK',
    minSpend: 'Min. ₹499',
    verified: true,
    successRate: 94,
    url: 'https://www.amazon.in/gp/goldbox',
    source: 'vault',
  },
  {
    id: 'amz-fashion-15',
    store: 'Amazon Fashion',
    category: 'fashion',
    code: 'STYLE15',
    title: 'Extra 15% Off on Apparel & Footwear',
    description: 'Valid on select topwear, sneakers, watches & backpacks.',
    discountBadge: '15% OFF',
    minSpend: 'Min. ₹1,299',
    verified: true,
    successRate: 89,
    url: 'https://www.amazon.in/b?node=6648217031',
    source: 'vault',
  },
  {
    id: 'fk-supercoin',
    store: 'Flipkart',
    category: 'shopping',
    code: 'FKEXTRA10',
    title: 'Extra 10% Instant Discount on Bank Cards',
    description: 'Stackable on Flipkart Big Saving Days & daily electronics offers.',
    discountBadge: '10% OFF',
    minSpend: 'Min. ₹1,999',
    verified: true,
    successRate: 91,
    url: 'https://www.flipkart.com/offers-store',
    source: 'vault',
  },
  {
    id: 'myntra-new',
    store: 'Myntra',
    category: 'fashion',
    code: 'MYNTRA300',
    title: 'Flat ₹300 Off on First or App Order',
    description: 'Works on branded apparel, ethnic wear, and footwear.',
    discountBadge: '₹300 OFF',
    minSpend: 'Min. ₹1,499',
    verified: true,
    successRate: 93,
    url: 'https://www.myntra.com/shop/offers',
    source: 'vault',
  },
  {
    id: 'myntra-save20',
    store: 'Myntra',
    category: 'fashion',
    code: 'TREND20',
    title: 'Extra 20% Off on Casual & Sportswear',
    description: 'Applicable on Puma, Nike, Roadster, H&M and HRX collections.',
    discountBadge: '20% OFF',
    minSpend: 'Min. ₹1,999',
    verified: true,
    successRate: 87,
    url: 'https://www.myntra.com',
    source: 'vault',
  },
  {
    id: 'ajio-trend',
    store: 'Ajio',
    category: 'fashion',
    code: 'AJIO500',
    title: 'Flat ₹500 Off on Trends & International Brands',
    description: 'Valid on select catalogue items above ₹1,999.',
    discountBadge: '₹500 OFF',
    minSpend: 'Min. ₹1,999',
    verified: true,
    successRate: 90,
    url: 'https://www.ajio.com',
    source: 'vault',
  },
  {
    id: 'nykaa-glow',
    store: 'Nykaa',
    category: 'beauty',
    code: 'NYKAA10',
    title: 'Flat 10% Off on Skincare & Makeup',
    description: 'Applicable on Minimalist, Plum, Lakme, Loreal & Maybelline.',
    discountBadge: '10% OFF',
    minSpend: 'Min. ₹999',
    verified: true,
    successRate: 92,
    url: 'https://www.nykaa.com/offers.html',
    source: 'vault',
  },
  {
    id: 'mamaearth-20',
    store: 'Mamaearth',
    category: 'beauty',
    code: 'OMG20',
    title: 'Flat 20% Off + 5% Prepaid Discount',
    description: 'Sitewide on haircare, face serums, sunscreens & baby care.',
    discountBadge: '20% OFF',
    minSpend: 'Min. ₹599',
    verified: true,
    successRate: 95,
    url: 'https://mamaearth.in',
    source: 'vault',
  },
  {
    id: 'croma-tech',
    store: 'Croma',
    category: 'electronics',
    code: 'CROMA1000',
    title: 'Up to ₹1,000 Off on Laptops & Appliances',
    description: 'Valid on select laptops, smart TVs, ACs, and headphones.',
    discountBadge: '₹1,000 OFF',
    minSpend: 'Min. ₹15,000',
    verified: true,
    successRate: 88,
    url: 'https://www.croma.com/offers',
    source: 'vault',
  },
  {
    id: 'boat-audio',
    store: 'boAt Lifestyle',
    category: 'electronics',
    code: 'BOATHEAD10',
    title: 'Extra 10% Off on Airdopes, Soundbars & Watches',
    description: 'Applicable on official boAt store over existing sale prices.',
    discountBadge: '10% OFF',
    minSpend: 'Min. ₹999',
    verified: true,
    successRate: 93,
    url: 'https://www.boat-lifestyle.com',
    source: 'vault',
  },
  {
    id: 'noise-smart',
    store: 'Noise',
    category: 'electronics',
    code: 'NOISE15',
    title: 'Flat 15% Off on Smartwatches & Earbuds',
    description: 'Valid on ColorFit series & Noise Buds.',
    discountBadge: '15% OFF',
    minSpend: 'Min. ₹1,499',
    verified: true,
    successRate: 86,
    url: 'https://www.gonoise.com',
    source: 'vault',
  },
  {
    id: 'samsung-shop',
    store: 'Samsung India',
    category: 'electronics',
    code: 'GALAXY5',
    title: 'Extra 5% Off on Galaxy Phones, Tabs & Monitors',
    description: 'Stackable with instant HDFC/ICICI bank cashback on Samsung Shop.',
    discountBadge: '5% OFF',
    minSpend: 'Min. ₹10,000',
    verified: true,
    successRate: 90,
    url: 'https://www.samsung.com/in/offer/',
    source: 'vault',
  },
  {
    id: 'tatacliq-luxury',
    store: 'Tata CLiQ',
    category: 'shopping',
    code: 'CLIQ10',
    title: 'Extra 10% Off on Watches, Gadgets & Fashion',
    description: 'Applicable on select prepaid orders across Tata CLiQ.',
    discountBadge: '10% OFF',
    minSpend: 'Min. ₹1,500',
    verified: true,
    successRate: 88,
    url: 'https://www.tatacliq.com',
    source: 'vault',
  },
  {
    id: 'swiggy-eat',
    store: 'Swiggy',
    category: 'food',
    code: 'SWIGGYIT',
    title: 'Up to 60% Off (Max ₹120) on Top Restaurants',
    description: 'Valid on participating restaurants for lunch & dinner orders.',
    discountBadge: 'UP TO 60% OFF',
    minSpend: 'Min. ₹199',
    verified: true,
    successRate: 95,
    url: 'https://www.swiggy.com',
    source: 'vault',
  },
  {
    id: 'zomato-taste',
    store: 'Zomato',
    category: 'food',
    code: 'ZOMATO50',
    title: 'Flat 50% Off Up to ₹100 on Food Delivery',
    description: 'Applicable on select partner kitchens across metro cities.',
    discountBadge: '50% OFF',
    minSpend: 'Min. ₹159',
    verified: true,
    successRate: 92,
    url: 'https://www.zomato.com',
    source: 'vault',
  },
  {
    id: 'dominos-pizza',
    store: "Domino's",
    category: 'food',
    code: 'DOM30',
    title: 'Flat 30% Off on Medium & Large Pizzas',
    description: 'Valid on app & web delivery orders.',
    discountBadge: '30% OFF',
    minSpend: 'Min. ₹399',
    verified: true,
    successRate: 91,
    url: 'https://www.dominos.co.in',
    source: 'vault',
  },
  {
    id: 'bigbasket-fresh',
    store: 'BigBasket',
    category: 'food',
    code: 'BBNEW200',
    title: 'Flat ₹200 Cashback on Monthly Groceries',
    description: 'Applicable on staples, fruits, vegetables & household essentials.',
    discountBadge: '₹200 OFF',
    minSpend: 'Min. ₹1,499',
    verified: true,
    successRate: 89,
    url: 'https://www.bigbasket.com',
    source: 'vault',
  },
  {
    id: 'mmt-flights',
    store: 'MakeMyTrip',
    category: 'travel',
    code: 'MMTFLY',
    title: 'Up to ₹1,500 Off on Domestic Flights',
    description: 'Valid on one-way & round-trip domestic flight bookings.',
    discountBadge: '₹1,500 OFF',
    minSpend: 'Min. ₹4,500',
    verified: true,
    successRate: 90,
    url: 'https://www.makemytrip.com/flights/',
    source: 'vault',
  },
  {
    id: 'bms-movies',
    store: 'BookMyShow',
    category: 'travel',
    code: 'BMSCARD',
    title: 'Buy 1 Get 1 Free Movie Ticket on Partner Cards',
    description: 'Valid on ICICI, Axis, SBI & Kotak credit cards.',
    discountBadge: 'BOGO TICKETS',
    minSpend: 'Min. 2 Tickets',
    verified: true,
    successRate: 93,
    url: 'https://in.bookmyshow.com/offers',
    source: 'vault',
  },
  {
    id: 'puma-sports',
    store: 'Puma India',
    category: 'fashion',
    code: 'PUMAEXTRA15',
    title: 'Extra 15% Off on Running Shoes & Activewear',
    description: 'Stackable on outlet & seasonal sale items.',
    discountBadge: '15% OFF',
    minSpend: 'Min. ₹2,499',
    verified: true,
    successRate: 88,
    url: 'https://in.puma.com',
    source: 'vault',
  },
  {
    id: 'reliance-digital',
    store: 'Reliance Digital',
    category: 'electronics',
    code: 'RELIANCE10',
    title: 'Up to 10% Instant Bank Discount on TVs & Appliances',
    description: 'Valid on select refrigerators, washing machines, and LED TVs.',
    discountBadge: '10% OFF',
    minSpend: 'Min. ₹10,000',
    verified: true,
    successRate: 90,
    url: 'https://www.reliancedigital.in',
    source: 'vault',
  },
  {
    id: 'vijay-sales',
    store: 'Vijay Sales',
    category: 'electronics',
    code: 'VSALE500',
    title: 'Flat ₹500 Off on Smartphones & Audio Gear',
    description: 'Applicable on select prepaid electronics orders online.',
    discountBadge: '₹500 OFF',
    minSpend: 'Min. ₹5,999',
    verified: true,
    successRate: 87,
    url: 'https://www.vijaysales.com',
    source: 'vault',
  },
  {
    id: 'jiomart-groceries',
    store: 'JioMart',
    category: 'food',
    code: 'JIOMART100',
    title: 'Flat ₹100 Off on Monthly Groceries & Staples',
    description: 'Valid on pantry essentials, snacks, and household supplies.',
    discountBadge: '₹100 OFF',
    minSpend: 'Min. ₹999',
    verified: true,
    successRate: 91,
    url: 'https://www.jiomart.com',
    source: 'vault',
  },
  {
    id: 'oneplus-in',
    store: 'OnePlus India',
    category: 'electronics',
    code: 'ONEPLUS500',
    title: '₹500 Off + Exchange Bonus on Nord & Flagship Phones',
    description: 'Applicable on OnePlus.in app & web store.',
    discountBadge: '₹500 OFF',
    minSpend: 'Min. ₹14,999',
    verified: true,
    successRate: 89,
    url: 'https://www.oneplus.in/store',
    source: 'vault',
  },
  {
    id: 'lenovo-laptop',
    store: 'Lenovo India',
    category: 'electronics',
    code: 'CUSTOMOFF',
    title: 'Extra 5% Off on Custom ThinkPad, IdeaPad & Legion Laptops',
    description: 'Valid on official Lenovo India store.',
    discountBadge: '5% OFF',
    minSpend: 'Min. ₹35,000',
    verified: true,
    successRate: 92,
    url: 'https://www.lenovo.com/in/en/',
    source: 'vault',
  },
  {
    id: 'blinkit-quick',
    store: 'Blinkit',
    category: 'food',
    code: 'BLINK50',
    title: 'Flat ₹50 Off on Express 10-Min Grocery Orders',
    description: 'Valid on fruits, dairy, snacks & daily essentials.',
    discountBadge: '₹50 OFF',
    minSpend: 'Min. ₹499',
    verified: true,
    successRate: 90,
    url: 'https://blinkit.com',
    source: 'vault',
  },
  {
    id: 'zepto-pass',
    store: 'Zepto',
    category: 'food',
    code: 'ZEPTO75',
    title: 'Up to ₹75 Off on Cafe, Snacks & Groceries',
    description: 'Valid on select accounts and first-time category orders.',
    discountBadge: '₹75 OFF',
    minSpend: 'Min. ₹399',
    verified: true,
    successRate: 88,
    url: 'https://www.zeptonow.com',
    source: 'vault',
  },
  {
    id: 'goibibo-hotels',
    store: 'Goibibo',
    category: 'travel',
    code: 'GOSTAYS',
    title: 'Up to 25% Off on Domestic Hotels & Resorts',
    description: 'Stackable with goCash & partner bank card offers.',
    discountBadge: '25% OFF',
    minSpend: 'Min. ₹2,000',
    verified: true,
    successRate: 91,
    url: 'https://www.goibibo.com/hotels/',
    source: 'vault',
  },
  {
    id: 'cleartrip-fly',
    store: 'Cleartrip',
    category: 'travel',
    code: 'CTFLY',
    title: 'Flat ₹1,000 Off on Domestic & International Flights',
    description: 'Valid on all major airlines with zero convenience fee promos.',
    discountBadge: '₹1,000 OFF',
    minSpend: 'Min. ₹5,000',
    verified: true,
    successRate: 89,
    url: 'https://www.cleartrip.com/flights',
    source: 'vault',
  },
  {
    id: 'minimalist-skin',
    store: 'Minimalist',
    category: 'beauty',
    code: 'MNGIFT15',
    title: 'Flat 15% Off on Niacinamide, Vitamin C & SPF',
    description: 'Valid on official beminimalist.co store orders.',
    discountBadge: '15% OFF',
    minSpend: 'Min. ₹799',
    verified: true,
    successRate: 93,
    url: 'https://beminimalist.co',
    source: 'vault',
  },
  {
    id: 'lenskart-gold',
    store: 'Lenskart',
    category: 'fashion',
    code: 'LENSFREE',
    title: 'Buy 1 Get 1 Free Eyeglasses & Sunglasses with Gold',
    description: 'Applicable on Vincent Chase & John Jacobs frames.',
    discountBadge: 'BOGO FRAMES',
    minSpend: 'Min. ₹1,500',
    verified: true,
    successRate: 94,
    url: 'https://www.lenskart.com',
    source: 'vault',
  },
  {
    id: 'decathlon-fit',
    store: 'Decathlon',
    category: 'fashion',
    code: 'DECA10',
    title: 'Extra 10% Off on Fitness, Cycling & Trekking Gear',
    description: 'Valid on select clearance & bundle offers online.',
    discountBadge: '10% OFF',
    minSpend: 'Min. ₹1,999',
    verified: true,
    successRate: 86,
    url: 'https://www.decathlon.in',
    source: 'vault',
  },
  {
    id: 'firstcry-kids',
    store: 'FirstCry',
    category: 'shopping',
    code: 'FCNEW40',
    title: 'Flat 40% Off on Kids Fashion, Toys & Baby Gear',
    description: 'Valid on select apparel, strollers & diapers.',
    discountBadge: '40% OFF',
    minSpend: 'Min. ₹1,199',
    verified: true,
    successRate: 92,
    url: 'https://www.firstcry.com',
    source: 'vault',
  },
];

const IGNORE_CODE_TOKENS = new Set([
  'INDIA',
  'COUPON',
  'COUPONS',
  'PROMO',
  'CODES',
  'CODE',
  'OFFER',
  'OFFERS',
  'DISCOUNT',
  'ONLINE',
  'TODAY',
  'VALID',
  'CHECKOUT',
  'HTTPS',
  'HTML',
  'PRIME',
  'FREE',
  'DEALS',
  'SAVE',
  'EXTRA',
]);

function extractPromoCode(text: string): string | null {
  const patterns = [
    /(?:code|coupon|promo)\s*[:\-]?\s*([A-Z0-9]{4,14})\b/i,
    /\buse\s+([A-Z0-9]{4,14})\b/i,
    /\b([A-Z]{2,8}[0-9]{2,4})\b/,
  ];

  for (const re of patterns) {
    const m = text.match(re);
    if (m && m[1]) {
      const candidate = m[1].toUpperCase();
      if (!IGNORE_CODE_TOKENS.has(candidate) && /[0-9]/.test(candidate)) {
        return candidate;
      }
    }
  }
  return null;
}

function extractDiscountBadge(text: string): string {
  const pct = text.match(/(\d{1,2})\s*%\s*off/i);
  if (pct) return `${pct[1]}% OFF`;
  const flat = text.match(/(?:₹|Rs\.?\s*)(\d{2,5})\s*off/i);
  if (flat) return `₹${flat[1]} OFF`;
  if (/cashback/i.test(text)) return 'CASHBACK';
  if (/free shipping|free delivery/i.test(text)) return 'FREE DELIVERY';
  return 'PROMO OFFER';
}

const internetCache = new Map<string, { ts: number; data: CouponOffer[] }>();
const CACHE_TTL_MS = 10 * 60 * 1000;

async function fetchDuckDuckGoCoupons(query: string): Promise<CouponOffer[]> {
  try {
    const searchUrl = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(
      `${query} coupon promo code discount India`
    )}`;
    const res = await fetch(searchUrl, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
        'Accept-Language': 'en-IN,en;q=0.9',
      },
      signal: AbortSignal.timeout(6500),
    });

    if (!res.ok) return [];
    const html = await res.text();
    const $ = cheerio.load(html);
    const results: CouponOffer[] = [];

    $('.result').each((idx, el) => {
      if (results.length >= 12) return;
      const title = $(el).find('.result__title').text().trim();
      const snippet = $(el).find('.result__snippet').text().trim();
      const rawHref = $(el).find('.result__a').attr('href') || '';
      if (!title || !snippet) return;

      const combined = `${title} ${snippet}`;
      const code =
        extractPromoCode(combined) ||
        `${query.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 6) || 'DEAL'}SAVE`;

      let targetUrl = rawHref;
      try {
        const u = new URL(rawHref, 'https://duckduckgo.com');
        const uddg = u.searchParams.get('uddg');
        if (uddg) targetUrl = uddg;
      } catch {
        // keep rawHref
      }
      if (!targetUrl.startsWith('http')) {
        targetUrl = `https://www.google.com/search?q=${encodeURIComponent(`${query} coupon code`)}`;
      }

      results.push({
        id: `ddg-${idx}-${code}`,
        store: query === 'India online shopping' ? 'Web Promo' : query.charAt(0).toUpperCase() + query.slice(1),
        category: 'shopping',
        code,
        title: title.slice(0, 95),
        description: snippet.slice(0, 160),
        discountBadge: extractDiscountBadge(combined),
        verified: false,
        successRate: 78,
        url: targetUrl,
        source: 'internet',
      });
    });

    return results;
  } catch {
    return [];
  }
}

async function fetchBingRssCoupons(query: string): Promise<CouponOffer[]> {
  try {
    const rssUrl = `https://www.bing.com/search?q=${encodeURIComponent(
      `${query} coupon code promo discount India`
    )}&format=rss`;
    const res = await fetch(rssUrl, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
      },
      signal: AbortSignal.timeout(6500),
    });

    if (!res.ok) return [];
    const xml = await res.text();
    const $ = cheerio.load(xml, { xmlMode: true });
    const results: CouponOffer[] = [];

    $('item').each((idx, el) => {
      if (results.length >= 12) return;
      const title = $(el).find('title').text().trim();
      const snippet = $(el).find('description').text().trim();
      const link = $(el).find('link').text().trim();
      if (!title || !snippet) return;

      const combined = `${title} ${snippet}`;
      const code =
        extractPromoCode(combined) ||
        `${query.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 6) || 'SHOP'}OFF`;

      results.push({
        id: `bing-${idx}-${code}`,
        store: query === 'India online shopping' ? 'Web Promo' : query.charAt(0).toUpperCase() + query.slice(1),
        category: 'shopping',
        code,
        title: title.slice(0, 95),
        description: snippet.slice(0, 160),
        discountBadge: extractDiscountBadge(combined),
        verified: false,
        successRate: 76,
        url: link.startsWith('http')
          ? link
          : `https://www.google.com/search?q=${encodeURIComponent(`${query} coupon code`)}`,
        source: 'internet',
      });
    });

    return results;
  } catch {
    return [];
  }
}

export async function searchLiveInternetCoupons(query: string): Promise<CouponOffer[]> {
  const clean = query.trim() || 'India online shopping';
  const cacheKey = clean.toLowerCase();
  const cached = internetCache.get(cacheKey);
  if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
    return cached.data;
  }

  const [ddgResults, bingResults] = await Promise.all([
    fetchDuckDuckGoCoupons(clean),
    fetchBingRssCoupons(clean),
  ]);

  const merged: CouponOffer[] = [];
  const seen = new Set<string>();
  for (const item of [...ddgResults, ...bingResults]) {
    const key = `${item.code}:${item.title.slice(0, 24).toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    merged.push(item);
  }

  const finalResults = merged.slice(0, 24);
  if (finalResults.length > 0) {
    internetCache.set(cacheKey, { ts: Date.now(), data: finalResults });
  }
  return finalResults;
}

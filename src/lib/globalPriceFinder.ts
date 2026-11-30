import * as cheerio from 'cheerio';
import { GlobalSearchResult, SourceCheckStatus, StoreOffer } from '@/types/deal';
import { extractAsinFromInput, fetchProductByAsin } from '@/lib/asinTracker';
import { getStoredDeals } from '@/lib/storage';
import { getCatalogOffers, upsertCatalogOffers } from '@/lib/catalogStorage';

const USER_AGENTS = [
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36',
];

function getRandomUserAgent(): string {
  return USER_AGENTS[Math.floor(Math.random() * USER_AGENTS.length)];
}

const ACCESSORY_TERMS = [
  'back cover',
  'silicone case',
  'flip cover',
  'bumper case',
  'tempered glass',
  'screen protector',
  'screen guard',
  'camera lens protector',
  'charging cable',
  'data cable',
  'replacement ear',
  'ear cushion',
  'earpads',
  'ear tips',
  'headband cover',
  'carrying case',
  'protective case',
  'sleeve for',
  'cover for',
  'case for',
  'compatible with',
  'skin sticker',
  'watch strap',
  'band for',
  'charging dock',
  'remote control for',
  'power adapter for',
  'charger for',
  'stand for',
  'mount for',
  'holder for',
  'empty box',
  'box only',
];

const STOP_WORDS = new Set([
  'with',
  'for',
  'and',
  'the',
  'in',
  'on',
  'of',
  'to',
  'by',
  'new',
  'latest',
  'online',
  'india',
  'price',
  'buy',
]);

function normalizeForMatch(text: string): string {
  return text.toLowerCase().replace(/[-_]/g, '').replace(/\s+/g, ' ').trim();
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t));
}

function isLikelyAccessoryMismatch(query: string, candidateTitle: string): boolean {
  const qLower = query.toLowerCase();
  const tLower = candidateTitle.toLowerCase();

  // If the user explicitly searched for an accessory, allow accessories
  const userWantsAccessory = ACCESSORY_TERMS.some((term) => qLower.includes(term)) ||
    /\b(case|cover|strap|cable|charger|adapter|glass|protector|sleeve|pouch|earpad|stand|mount|remote)\b/i.test(qLower);

  if (userWantsAccessory) return false;

  return ACCESSORY_TERMS.some((term) => tLower.includes(term));
}

function computeMatchScore(query: string, candidateTitle: string): number {
  if (isLikelyAccessoryMismatch(query, candidateTitle)) {
    return 0;
  }
  const qTokens = tokenize(query);
  if (qTokens.length === 0) return 0;

  const tLower = candidateTitle.toLowerCase();
  const tNormalized = normalizeForMatch(candidateTitle);
  const tWords = new Set(tokenize(candidateTitle));

  let matched = 0;
  for (const token of qTokens) {
    const cleanToken = token.replace(/[-_]/g, '');
    const hasDigit = /\d/.test(cleanToken);

    // Model numbers / numeric tokens (e.g. 15, 128gb, wh1000xm5, xm5, s24, m3) MUST match
    const tokenMatched = hasDigit
      ? tNormalized.includes(cleanToken)
      : tWords.has(token) || (token.length >= 4 && tLower.includes(token));

    if (hasDigit && !tokenMatched) {
      return 0;
    }

    if (tokenMatched) {
      matched += 1;
    }
  }

  const score = matched / qTokens.length;
  // Require strong overlap for multi-word queries so unrelated products don't slip through
  if (qTokens.length >= 2 && score < 0.65) {
    return 0;
  }
  return score;
}

function computeVariantScore(query: string, candidateTitle: string): number {
  if (isLikelyAccessoryMismatch(query, candidateTitle)) {
    return 0;
  }
  const qTokens = tokenize(query);
  if (qTokens.length === 0) return 0;

  const tLower = candidateTitle.toLowerCase();
  const tNormalized = normalizeForMatch(candidateTitle);
  const tWords = new Set(tokenize(candidateTitle));

  let matched = 0;
  for (const token of qTokens) {
    const cleanToken = token.replace(/[-_]/g, '');
    if (tWords.has(token) || tNormalized.includes(cleanToken) || (token.length >= 4 && tLower.includes(token))) {
      matched += 1;
    }
  }
  const score = matched / qTokens.length;
  return score >= 0.4 ? score : 0;
}

function parseINR(raw: string): number {
  const cleaned = raw.replace(/[^\d.]/g, '');
  const val = parseFloat(cleaned);
  return Number.isFinite(val) && val > 0 ? Math.round(val) : 0;
}

function extractQueryFromUrl(input: string): string | null {
  try {
    const parsed = new URL(input.trim());
    const segments = parsed.pathname
      .split('/')
      .filter((s) => s && s.length > 3 && !['dp', 'gp', 'product', 'p', 'itm', 'buy'].includes(s.toLowerCase()));
    if (segments.length > 0) {
      // Pick the longest descriptive slug segment
      const slug = segments.sort((a, b) => b.length - a.length)[0];
      return slug.replace(/[-_]+/g, ' ').replace(/\b[A-Z0-9]{10}\b/g, '').trim();
    }
  } catch {
    // Not a URL
  }
  return null;
}

function shortenTitleForSearch(title: string): string {
  // Strip parenthetical clutter like "(Black, 128 GB)" -> keep core model tokens
  const cleaned = title
    .replace(/\|.*$/, '')
    .replace(/\[.*?\]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const words = cleaned.split(' ').slice(0, 8);
  return words.join(' ');
}

interface StoreSearchOutput {
  store: string;
  status: SourceCheckStatus['status'];
  offers: StoreOffer[];
}

async function searchLocalDeals(query: string): Promise<StoreSearchOutput> {
  try {
    const [deals, catalog] = await Promise.all([getStoredDeals(), getCatalogOffers()]);
    const now = new Date().toISOString();
    const matched: StoreOffer[] = [];

    for (const deal of deals) {
      const score = computeMatchScore(query, deal.title);
      if (score >= 0.5) {
        matched.push({
          store: 'BumperDeals (Amazon)',
          title: deal.title,
          price: deal.currentPrice,
          originalPrice: deal.originalPrice,
          discountPercentage: deal.discountPercentage,
          url: deal.url,
          imageUrl: deal.imageUrl,
          rating: deal.rating,
          inStock: deal.isAvailable,
          matchScore: score,
          lastCheckedAt: deal.lastCheckedAt || now,
        });
      }
    }

    for (const item of catalog) {
      const score = computeMatchScore(query, item.title);
      if (score >= 0.5) {
        matched.push({ ...item, matchScore: score });
      }
    }

    matched.sort((a, b) => a.price - b.price);
    return {
      store: 'Local Deals DB',
      status: matched.length > 0 ? 'ok' : 'no_results',
      offers: matched.slice(0, 20),
    };
  } catch {
    return { store: 'Local Deals DB', status: 'no_results', offers: [] };
  }
}

async function searchAmazonIndia(query: string): Promise<StoreSearchOutput> {
  const url = `https://www.amazon.in/s?k=${encodeURIComponent(query)}`;
  const now = new Date().toISOString();

  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': getRandomUserAgent(),
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-IN,en;q=0.9',
        'Cookie': 'i18n-prefs=INR;',
        'Cache-Control': 'no-cache',
      },
      signal: AbortSignal.timeout(6500),
      next: { revalidate: 0 },
    });

    if (!res.ok) {
      return { store: 'Amazon India', status: 'blocked', offers: [] };
    }

    const html = await res.text();
    if (!html.includes('s-search-result')) {
      return { store: 'Amazon India', status: html.toLowerCase().includes('captcha') ? 'blocked' : 'no_results', offers: [] };
    }

    const $ = cheerio.load(html);
    const offers: StoreOffer[] = [];

    $('[data-component-type="s-search-result"]').each((_, el) => {
      if (offers.length >= 20) return;
      const $el = $(el);
      const asin = $el.attr('data-asin') || '';
      const title = $el.find('h2 a span, h2 span').first().text().trim();
      if (!title) return;

      const score = computeMatchScore(query, title);
      if (score < 0.4) return;

      const currentPrice = parseINR($el.find('.a-price .a-offscreen').first().text());
      if (!currentPrice) return;

      const originalPrice = parseINR(
        $el.find('.a-price[data-a-strike="true"] .a-offscreen, .a-text-price .a-offscreen').first().text()
      ) || undefined;

      let link = $el.find('h2 a').attr('href') || '';
      if (link && !link.startsWith('http')) {
        link = `https://www.amazon.in${link}`;
      } else if (!link && asin) {
        link = `https://www.amazon.in/dp/${asin}`;
      }

      const imageUrl = $el.find('img.s-image').attr('src') || undefined;
      const ratingText = $el.find('.a-icon-alt').first().text();
      const ratingMatch = ratingText.match(/([\d.]+)\s*out of 5/i);
      const rating = ratingMatch ? parseFloat(ratingMatch[1]) : undefined;

      const discountPercentage =
        originalPrice && originalPrice > currentPrice
          ? Math.round(((originalPrice - currentPrice) / originalPrice) * 100)
          : undefined;

      offers.push({
        store: 'Amazon India',
        title,
        price: currentPrice,
        originalPrice,
        discountPercentage,
        url: link,
        imageUrl,
        rating,
        inStock: true,
        matchScore: score,
        lastCheckedAt: now,
      });
    });

    return {
      store: 'Amazon India',
      status: offers.length > 0 ? 'ok' : 'no_results',
      offers,
    };
  } catch {
    return { store: 'Amazon India', status: 'blocked', offers: [] };
  }
}

async function searchFlipkart(query: string): Promise<StoreSearchOutput> {
  const url = `https://www.flipkart.com/search?q=${encodeURIComponent(query)}`;
  const now = new Date().toISOString();

  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': getRandomUserAgent(),
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-IN,en;q=0.9',
      },
      signal: AbortSignal.timeout(6500),
      next: { revalidate: 0 },
    });

    if (!res.ok) {
      return { store: 'Flipkart', status: 'blocked', offers: [] };
    }

    const html = await res.text();
    const $ = cheerio.load(html);
    const offers: StoreOffer[] = [];

    $('[data-id]').each((_, el) => {
      if (offers.length >= 20) return;
      const $el = $(el);
      const anchor = $el.find('a[href*="/p/"]').first();
      const href = anchor.attr('href');
      if (!href) return;

      const title =
        $el.find('div.KzDlHZ, a.wjcEIp, a.WKTcLC, div.syl9yP').first().text().trim() ||
        $el.find('img').first().attr('alt')?.trim() ||
        '';
      if (!title) return;

      const score = computeMatchScore(query, title);
      if (score < 0.4) return;

      // Flipkart price blocks typically start with ₹
      const priceText = $el.find('div.Nx9bqj, div._30jeq3').first().text();
      const price = parseINR(priceText);
      if (!price) return;

      const origText = $el.find('div.yRaY8j, div._3I9_wc').first().text();
      const originalPrice = parseINR(origText) || undefined;

      const discountPercentage =
        originalPrice && originalPrice > price
          ? Math.round(((originalPrice - price) / originalPrice) * 100)
          : undefined;

      const imageUrl = $el.find('img').first().attr('src') || undefined;
      const ratingText = $el.find('div.XQDdHH, div._3LWZlK').first().text().trim();
      const rating = ratingText && !Number.isNaN(parseFloat(ratingText)) ? parseFloat(ratingText) : undefined;

      offers.push({
        store: 'Flipkart',
        title,
        price,
        originalPrice,
        discountPercentage,
        url: href.startsWith('http') ? href : `https://www.flipkart.com${href}`,
        imageUrl,
        rating,
        inStock: true,
        matchScore: score,
        lastCheckedAt: now,
      });
    });

    return {
      store: 'Flipkart',
      status: offers.length > 0 ? 'ok' : 'no_results',
      offers,
    };
  } catch {
    return { store: 'Flipkart', status: 'blocked', offers: [] };
  }
}

async function searchCroma(query: string): Promise<StoreSearchOutput> {
  const apiUrl = `https://api.croma.com/searchservices/v1/search?currentPage=0&pageSize=24&query=${encodeURIComponent(query)}:relevance&fields=FULL&channel=WEB&channelCode=400049`;
  const now = new Date().toISOString();

  try {
    const res = await fetch(apiUrl, {
      headers: {
        'User-Agent': getRandomUserAgent(),
        'Accept': 'application/json',
        'Origin': 'https://www.croma.com',
        'Referer': 'https://www.croma.com/',
      },
      signal: AbortSignal.timeout(6000),
      next: { revalidate: 0 },
    });

    if (!res.ok) {
      return { store: 'Croma', status: 'blocked', offers: [] };
    }

    const data = await res.json();
    const products = Array.isArray(data?.products) ? data.products : [];
    const offers: StoreOffer[] = [];

    for (const p of products.slice(0, 20)) {
      const title = String(p?.name || '').trim();
      if (!title) continue;

      const score = computeMatchScore(query, title);
      if (score < 0.4) continue;

      const price = Math.round(Number(p?.price?.value || 0));
      if (!price || price <= 0) continue;

      const originalPrice = Math.round(Number(p?.mrp?.value || 0)) || undefined;
      const discountPercentage =
        originalPrice && originalPrice > price
          ? Math.round(((originalPrice - price) / originalPrice) * 100)
          : undefined;

      const productUrl = p?.url ? `https://www.croma.com${p.url}` : `https://www.croma.com/searchB?q=${encodeURIComponent(query)}`;
      const imageUrl = p?.plpImage || p?.images?.[0]?.url || undefined;

      offers.push({
        store: 'Croma',
        title,
        price,
        originalPrice,
        discountPercentage,
        url: productUrl,
        imageUrl,
        rating: p?.averageRating ? Number(p.averageRating) : undefined,
        inStock: p?.stock?.stockLevelStatus !== 'outOfStock',
        matchScore: score,
        lastCheckedAt: now,
      });
    }

    return {
      store: 'Croma',
      status: offers.length > 0 ? 'ok' : 'no_results',
      offers,
    };
  } catch {
    return { store: 'Croma', status: 'blocked', offers: [] };
  }
}

const KNOWN_WEB_STORES: { domain: string; label: string }[] = [
  { domain: 'tatacliq.com', label: 'Tata CLiQ' },
  { domain: 'reliancedigital.in', label: 'Reliance Digital' },
  { domain: 'vijaysales.com', label: 'Vijay Sales' },
  { domain: 'jiomart.com', label: 'JioMart' },
  { domain: 'myntra.com', label: 'Myntra' },
  { domain: 'ajio.com', label: 'AJIO' },
  { domain: 'nykaa.com', label: 'Nykaa' },
  { domain: 'snapdeal.com', label: 'Snapdeal' },
  { domain: 'croma.com', label: 'Croma' },
  { domain: 'flipkart.com', label: 'Flipkart' },
  { domain: 'amazon.in', label: 'Amazon India' },
  { domain: 'apple.com', label: 'Apple Store' },
  { domain: 'samsung.com', label: 'Samsung' },
  { domain: 'meesho.com', label: 'Meesho' },
  { domain: 'shopclues.com', label: 'ShopClues' },
  { domain: 'oneplus.in', label: 'OnePlus' },
  { domain: 'mi.com', label: 'Xiaomi' },
  { domain: 'boat-lifestyle.com', label: 'boAt' },
  { domain: 'lenovo.com', label: 'Lenovo' },
  { domain: 'hp.com', label: 'HP Store' },
  { domain: 'dell.com', label: 'Dell' },
  { domain: 'decathlon.in', label: 'Decathlon' },
  { domain: 'firstcry.com', label: 'FirstCry' },
];

async function searchRelianceDigital(query: string): Promise<StoreSearchOutput> {
  const apiUrl = `https://www.reliancedigital.in/ext/raven-api/catalog/v1.0/products?q=${encodeURIComponent(query)}&page_no=1&page_size=24`;
  const now = new Date().toISOString();

  try {
    const res = await fetch(apiUrl, {
      headers: {
        'User-Agent': getRandomUserAgent(),
        'Accept': 'application/json',
        'Referer': 'https://www.reliancedigital.in/',
      },
      signal: AbortSignal.timeout(6000),
      next: { revalidate: 0 },
    });

    if (!res.ok) {
      return { store: 'Reliance Digital', status: 'blocked', offers: [] };
    }

    const data = await res.json();
    const items = Array.isArray(data?.items) ? data.items : [];
    const offers: StoreOffer[] = [];

    for (const item of items.slice(0, 20)) {
      const title = String(item?.name || '').trim();
      if (!title) continue;

      const score = computeMatchScore(query, title);
      if (score <= 0) continue;

      const price = Math.round(Number(item?.price?.effective?.min || item?.price?.marked?.min || 0));
      if (!price || price <= 0) continue;

      const originalPrice = Math.round(Number(item?.price?.marked?.min || 0)) || undefined;
      const discountPercentage =
        originalPrice && originalPrice > price
          ? Math.round(((originalPrice - price) / originalPrice) * 100)
          : undefined;

      const slug = item?.slug ? `https://www.reliancedigital.in/product/${item.slug}` : `https://www.reliancedigital.in/products?q=${encodeURIComponent(query)}`;
      const imageUrl = item?.medias?.[0]?.url || undefined;

      offers.push({
        store: 'Reliance Digital',
        title,
        price,
        originalPrice,
        discountPercentage,
        url: slug,
        imageUrl,
        inStock: item?.sellable !== false,
        matchScore: score,
        lastCheckedAt: now,
      });
    }

    return {
      store: 'Reliance Digital',
      status: offers.length > 0 ? 'ok' : 'no_results',
      offers,
    };
  } catch {
    return { store: 'Reliance Digital', status: 'blocked', offers: [] };
  }
}

async function searchSnapdeal(query: string): Promise<StoreSearchOutput> {
  const url = `https://www.snapdeal.com/search?keyword=${encodeURIComponent(query)}&sort=rlvncy`;
  const now = new Date().toISOString();

  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': getRandomUserAgent(),
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-IN,en;q=0.9',
      },
      signal: AbortSignal.timeout(6000),
      next: { revalidate: 0 },
    });

    if (!res.ok) {
      return { store: 'Snapdeal', status: 'blocked', offers: [] };
    }

    const html = await res.text();
    const $ = cheerio.load(html);
    const offers: StoreOffer[] = [];

    $('.product-tuple-listing').each((_, el) => {
      if (offers.length >= 15) return;
      const $el = $(el);
      const title = $el.find('.product-title').first().text().trim();
      if (!title) return;

      const score = computeMatchScore(query, title);
      if (score <= 0) return;

      const price = parseINR($el.find('.product-price').first().text());
      if (!price) return;

      const originalPrice = parseINR($el.find('.product-desc-price').first().text()) || undefined;
      const href = $el.find('a.dp-widget-link').first().attr('href') || '';
      if (!href) return;

      const imageUrl = $el.find('img.product-image').attr('src') || $el.find('img.product-image').attr('data-src') || undefined;
      const discountPercentage =
        originalPrice && originalPrice > price
          ? Math.round(((originalPrice - price) / originalPrice) * 100)
          : undefined;

      offers.push({
        store: 'Snapdeal',
        title,
        price,
        originalPrice,
        discountPercentage,
        url: href.startsWith('http') ? href : `https://www.snapdeal.com${href}`,
        imageUrl,
        inStock: true,
        matchScore: score,
        lastCheckedAt: now,
      });
    });

    return {
      store: 'Snapdeal',
      status: offers.length > 0 ? 'ok' : 'no_results',
      offers,
    };
  } catch {
    return { store: 'Snapdeal', status: 'blocked', offers: [] };
  }
}

async function searchBingWeb(query: string): Promise<StoreSearchOutput> {
  const searchUrl = `https://www.bing.com/search?q=${encodeURIComponent(`${query} price india ₹`)}&cc=IN`;
  const now = new Date().toISOString();

  try {
    const res = await fetch(searchUrl, {
      headers: {
        'User-Agent': getRandomUserAgent(),
        'Accept': 'text/html,application/xhtml+xml',
        'Accept-Language': 'en-IN,en;q=0.9',
      },
      signal: AbortSignal.timeout(6000),
      next: { revalidate: 0 },
    });

    if (!res.ok) {
      return { store: 'Bing Web', status: 'blocked', offers: [] };
    }

    const html = await res.text();
    const $ = cheerio.load(html);
    const offers: StoreOffer[] = [];

    $('li.b_algo').each((_, el) => {
      if (offers.length >= 10) return;
      const $el = $(el);
      const anchor = $el.find('h2 a').first();
      const title = anchor.text().trim();
      const href = anchor.attr('href') || '';
      const snippet = $el.find('.b_caption p').text().trim();

      if (!title || !href) return;
      const matchedStore = KNOWN_WEB_STORES.find((s) => href.toLowerCase().includes(s.domain));
      if (!matchedStore) return;

      const score = computeMatchScore(query, `${title} ${snippet}`);
      if (score <= 0) return;

      const priceMatch = `${title} ${snippet}`.match(/(?:₹|Rs\.?|INR)\s*([\d,]{3,8})/i);
      if (!priceMatch) return;

      const price = parseINR(priceMatch[1]);
      if (!price || price < 50) return;

      offers.push({
        store: matchedStore.label,
        title,
        price,
        url: href,
        inStock: true,
        matchScore: score,
        lastCheckedAt: now,
      });
    });

    return {
      store: 'Bing Web',
      status: offers.length > 0 ? 'ok' : 'no_results',
      offers,
    };
  } catch {
    return { store: 'Bing Web', status: 'blocked', offers: [] };
  }
}

async function searchWebWide(query: string): Promise<StoreSearchOutput> {
  const searchUrl = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(`${query} price india ₹`)}`;
  const now = new Date().toISOString();

  try {
    const res = await fetch(searchUrl, {
      headers: {
        'User-Agent': getRandomUserAgent(),
        'Accept': 'text/html,application/xhtml+xml',
        'Accept-Language': 'en-IN,en;q=0.9',
      },
      signal: AbortSignal.timeout(6500),
      next: { revalidate: 0 },
    });

    if (!res.ok) {
      return { store: 'Web Search', status: 'blocked', offers: [] };
    }

    const html = await res.text();
    const $ = cheerio.load(html);
    const offers: StoreOffer[] = [];

    $('.result').each((_, el) => {
      if (offers.length >= 10) return;
      const $el = $(el);
      const titleEl = $el.find('.result__a').first();
      const title = titleEl.text().trim();
      let href = titleEl.attr('href') || '';
      const snippet = $el.find('.result__snippet').text().trim();

      if (!title || !href) return;

      // Unwrap DuckDuckGo redirect URL if present
      if (href.includes('uddg=')) {
        try {
          const parsed = new URL(href.startsWith('http') ? href : `https:${href}`);
          href = parsed.searchParams.get('uddg') || href;
        } catch {
          // keep original
        }
      }

      const matchedStore = KNOWN_WEB_STORES.find((s) => href.toLowerCase().includes(s.domain));
      if (!matchedStore) return;

      const score = computeMatchScore(query, `${title} ${snippet}`);
      if (score < 0.4) return;

      // Extract ₹ / Rs. / INR prices from title + snippet
      const priceMatch = `${title} ${snippet}`.match(/(?:₹|Rs\.?|INR)\s*([\d,]{3,8})/i);
      if (!priceMatch) return;

      const price = parseINR(priceMatch[1]);
      if (!price || price < 50) return;

      offers.push({
        store: `${matchedStore.label} (Web)`,
        title,
        price,
        url: href,
        inStock: true,
        matchScore: score,
        lastCheckedAt: now,
      });
    });

    return {
      store: 'Web Search',
      status: offers.length > 0 ? 'ok' : 'no_results',
      offers,
    };
  } catch {
    return { store: 'Web Search', status: 'blocked', offers: [] };
  }
}

/**
 * Globally searches for any product (whether listed in BumperDeals or not) across
 * Amazon India, Flipkart, Croma, Local Deals DB, and Web Search, returning
 * all matched store offers sorted from lowest to highest price.
 */
export async function searchGlobalProductPrices(rawInput: string): Promise<GlobalSearchResult> {
  const input = rawInput.trim();
  const now = new Date().toISOString();

  let searchQuery = input;
  let canonicalTitle = input;
  let canonicalImage = '';
  const seededOffers: StoreOffer[] = [];

  // 1. If input is an Amazon ASIN or URL, fetch exact product details first
  const asin = extractAsinFromInput(input);
  if (asin) {
    const product = await fetchProductByAsin(asin, 0);
    if (product) {
      canonicalTitle = product.title;
      canonicalImage = product.imageUrl;
      searchQuery = shortenTitleForSearch(product.title);
      seededOffers.push({
        store: 'Amazon India',
        title: product.title,
        price: product.currentPrice,
        originalPrice: product.originalPrice > product.currentPrice ? product.originalPrice : undefined,
        discountPercentage:
          product.originalPrice > product.currentPrice
            ? Math.round(((product.originalPrice - product.currentPrice) / product.originalPrice) * 100)
            : undefined,
        url: product.url,
        imageUrl: product.imageUrl,
        inStock: true,
        matchScore: 1,
        lastCheckedAt: now,
      });
    }
  } else if (/^https?:\/\//i.test(input)) {
    const slugQuery = extractQueryFromUrl(input);
    if (slugQuery) {
      searchQuery = slugQuery;
      canonicalTitle = slugQuery;
    }
  }

  // 2. Run all store searches in parallel
  const results = await Promise.all([
    searchLocalDeals(searchQuery),
    searchAmazonIndia(searchQuery),
    searchFlipkart(searchQuery),
    searchCroma(searchQuery),
    searchRelianceDigital(searchQuery),
    searchSnapdeal(searchQuery),
    searchWebWide(searchQuery),
    searchBingWeb(searchQuery),
  ]);

  const sourcesChecked: SourceCheckStatus[] = results.map((r) => ({
    store: r.store,
    status: r.status,
    count: r.offers.length,
  }));

  const combined = [...seededOffers, ...results.flatMap((r) => r.offers)];

  // 3. Deduplicate by store + price + url
  const dedupedMap = new Map<string, StoreOffer>();
  for (const offer of combined) {
    const key = `${offer.store.replace(' (Web)', '')}-${offer.price}-${offer.url.slice(0, 60)}`;
    if (!dedupedMap.has(key)) {
      dedupedMap.set(key, offer);
    }
  }

  let offers = Array.from(dedupedMap.values()).sort((a, b) => a.price - b.price);

  // 4. Outlier guard: filter out suspiciously cheap accessories/parts (< 25% of top-scored offer's price)
  if (offers.length >= 2) {
    const bestScored = [...offers].sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0))[0];
    const medianPrice = offers[Math.floor(offers.length / 2)].price;
    const referencePrice = Math.max(medianPrice, bestScored?.price || 0);
    const filtered = offers.filter((o) => o.price >= referencePrice * 0.25);
    if (filtered.length > 0) {
      offers = filtered;
    }
  }

  if (offers.length > 0) {
    offers[0] = { ...offers[0], isLowest: true };
    const bestMatch = [...offers].sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0))[0];
    if (!canonicalImage) {
      canonicalImage = bestMatch?.imageUrl || offers.find((o) => o.imageUrl)?.imageUrl || '';
    }
    if (canonicalTitle === input) {
      canonicalTitle = bestMatch?.title || offers[0].title;
    }
  }

  // 5. Auto-index discovered offers into the evergreen internet catalog (non-blocking)
  if (offers.length > 0) {
    void upsertCatalogOffers(offers.slice(0, 20));
  }

  // 6. Related product recommendations from local deals + evergreen catalog (up to 12 variants/alternatives)
  const recommendations = await getRelatedProductRecommendations(searchQuery, offers[0]?.title);

  return {
    query: searchQuery,
    canonicalTitle,
    imageUrl: canonicalImage,
    lowestOffer: offers[0] || null,
    offers,
    recommendations,
    sourcesChecked,
    searchedAt: now,
  };
}

export async function getProductSuggestions(partialQuery: string, limit = 6): Promise<{ title: string; price?: number; imageUrl?: string; source: string }[]> {
  const q = partialQuery.trim().toLowerCase();
  if (q.length < 2) return [];

  const qTokens = tokenize(q);
  const [deals, catalog] = await Promise.all([getStoredDeals(), getCatalogOffers()]);
  const scored: { title: string; price: number; imageUrl?: string; source: string; score: number }[] = [];

  for (const deal of deals) {
    const tLower = deal.title.toLowerCase();
    let hits = 0;
    for (const t of qTokens) {
      if (tLower.includes(t)) hits += 1;
    }
    if (hits > 0) {
      const score = hits / Math.max(1, qTokens.length) + (tLower.startsWith(q) ? 0.5 : 0);
      scored.push({
        title: shortenTitleForSearch(deal.title),
        price: deal.currentPrice,
        imageUrl: deal.imageUrl,
        source: deal.brandName || 'BumperDeals',
        score,
      });
    }
  }

  for (const item of catalog) {
    const tLower = item.title.toLowerCase();
    let hits = 0;
    for (const t of qTokens) {
      if (tLower.includes(t)) hits += 1;
    }
    if (hits > 0) {
      const score = hits / Math.max(1, qTokens.length) + (tLower.startsWith(q) ? 0.5 : 0);
      scored.push({
        title: shortenTitleForSearch(item.title),
        price: item.price,
        imageUrl: item.imageUrl,
        source: item.store,
        score,
      });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  const seen = new Set<string>();
  const unique: { title: string; price?: number; imageUrl?: string; source: string }[] = [];
  for (const item of scored) {
    const key = item.title.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      unique.push({ title: item.title, price: item.price, imageUrl: item.imageUrl, source: item.source });
      if (unique.length >= limit) break;
    }
  }
  return unique;
}

async function getRelatedProductRecommendations(query: string, excludeTitle?: string): Promise<StoreOffer[]> {
  try {
    const [deals, catalog] = await Promise.all([getStoredDeals(), getCatalogOffers()]);
    const qTokens = tokenize(query);
    if (qTokens.length === 0) return [];
    const now = new Date().toISOString();
    const excludeLower = (excludeTitle || '').toLowerCase();

    const scored: { offer: StoreOffer; score: number }[] = [];
    for (const deal of deals) {
      const tLower = deal.title.toLowerCase();
      if (excludeLower && tLower === excludeLower) continue;
      const score = computeVariantScore(query, deal.title);
      if (score > 0) {
        scored.push({
          score: score + (deal.ratingCount ? Math.min(0.2, Math.log10(deal.ratingCount + 1) * 0.05) : 0),
          offer: {
            store: deal.brandName || 'BumperDeals',
            title: deal.title,
            price: deal.currentPrice,
            originalPrice: deal.originalPrice,
            discountPercentage: deal.discountPercentage,
            url: deal.url,
            imageUrl: deal.imageUrl,
            rating: deal.rating,
            inStock: deal.isAvailable,
            lastCheckedAt: deal.lastCheckedAt || now,
          },
        });
      }
    }

    for (const item of catalog) {
      const tLower = item.title.toLowerCase();
      if (excludeLower && tLower === excludeLower) continue;
      const score = computeVariantScore(query, item.title);
      if (score > 0) {
        scored.push({ score, offer: item });
      }
    }

    scored.sort((a, b) => b.score - a.score);
    const seen = new Set<string>();
    const unique: StoreOffer[] = [];
    for (const s of scored) {
      const key = s.offer.title.toLowerCase().slice(0, 40);
      if (!seen.has(key)) {
        seen.add(key);
        unique.push(s.offer);
        if (unique.length >= 12) break;
      }
    }
    return unique;
  } catch {
    return [];
  }
}

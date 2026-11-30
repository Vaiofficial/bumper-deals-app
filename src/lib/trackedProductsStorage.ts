import fs from 'fs';
import path from 'path';
import { GlobalSearchResult, StoreOffer, TrackedPricePoint, TrackedProduct } from '@/types/deal';

const DATA_DIR = path.join(process.cwd(), 'data');
const TRACKED_FILE = path.join(DATA_DIR, 'tracked-products.json');
const MAX_HISTORY_POINTS = 180;

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function slugifyId(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48);
}

function computeStats(history: TrackedPricePoint[], currentLowestPrice: number) {
  const prices = history.map((h) => h.price).filter((p) => p > 0);
  if (prices.length === 0) {
    return {
      lowestPriceEver: currentLowestPrice,
      highestPriceEver: currentLowestPrice,
      averagePrice: currentLowestPrice,
    };
  }
  const lowestPriceEver = Math.min(...prices, currentLowestPrice);
  const highestPriceEver = Math.max(...prices, currentLowestPrice);
  const sum = prices.reduce((acc, p) => acc + p, 0);
  const averagePrice = Math.round(sum / prices.length);
  return { lowestPriceEver, highestPriceEver, averagePrice };
}

function buildPricePoint(offers: StoreOffer[], timestamp: string): TrackedPricePoint | null {
  if (offers.length === 0) return null;
  const lowest = offers[0];
  // Keep one lowest price per store for compact history snapshots
  const perStore = new Map<string, number>();
  for (const o of offers) {
    const existing = perStore.get(o.store);
    if (existing === undefined || o.price < existing) {
      perStore.set(o.store, o.price);
    }
  }
  return {
    timestamp,
    price: lowest.price,
    store: lowest.store,
    url: lowest.url,
    storePrices: Array.from(perStore.entries()).map(([store, price]) => ({ store, price })),
  };
}

export async function getTrackedProducts(): Promise<TrackedProduct[]> {
  try {
    ensureDataDir();
    if (!fs.existsSync(TRACKED_FILE)) {
      return [];
    }
    const raw = fs.readFileSync(TRACKED_FILE, 'utf-8');
    if (!raw.trim()) return [];
    return JSON.parse(raw);
  } catch (error) {
    console.error('Error reading tracked products:', error);
    return [];
  }
}

function writeTrackedProducts(items: TrackedProduct[]) {
  ensureDataDir();
  fs.writeFileSync(TRACKED_FILE, JSON.stringify(items, null, 2), 'utf-8');
}

export async function upsertTrackedProductFromSearch(
  searchResult: GlobalSearchResult,
  targetPrice?: number,
  asin?: string
): Promise<TrackedProduct> {
  const items = await getTrackedProducts();
  const now = new Date().toISOString();
  const lowest = searchResult.lowestOffer;
  const currentLowestPrice = lowest?.price || 0;
  const currentLowestStore = lowest?.store || 'Unknown';
  const currentLowestUrl = lowest?.url || '';

  const id = asin || slugifyId(searchResult.query) || `track-${Date.now()}`;
  const existingIndex = items.findIndex((t) => t.id === id || t.query.toLowerCase() === searchResult.query.toLowerCase());

  const newPoint = buildPricePoint(searchResult.offers, now);

  if (existingIndex >= 0) {
    const existing = items[existingIndex];
    const history = [...(existing.history || [])];
    if (newPoint) {
      const last = history[history.length - 1];
      const hoursSinceLast = last
        ? (Date.now() - new Date(last.timestamp).getTime()) / (1000 * 60 * 60)
        : 999;
      // Record if price changed, store changed, or >= 1 hour elapsed
      if (!last || last.price !== newPoint.price || last.store !== newPoint.store || hoursSinceLast >= 1) {
        history.push(newPoint);
      }
    }
    const trimmedHistory = history.slice(-MAX_HISTORY_POINTS);
    const effectivePrice = currentLowestPrice > 0 ? currentLowestPrice : existing.currentLowestPrice;
    const effectiveTarget = targetPrice !== undefined && targetPrice > 0 ? targetPrice : existing.targetPrice;
    const stats = computeStats(trimmedHistory, effectivePrice);

    const updated: TrackedProduct = {
      ...existing,
      title: searchResult.canonicalTitle || existing.title,
      imageUrl: searchResult.imageUrl || existing.imageUrl,
      targetPrice: effectiveTarget,
      currentLowestPrice: effectivePrice,
      currentLowestStore: currentLowestPrice > 0 ? currentLowestStore : existing.currentLowestStore,
      currentLowestUrl: currentLowestUrl || existing.currentLowestUrl,
      ...stats,
      isTargetMet: effectiveTarget ? effectivePrice > 0 && effectivePrice <= effectiveTarget : false,
      offers: searchResult.offers.length > 0 ? searchResult.offers : existing.offers,
      history: trimmedHistory,
      lastCheckedAt: now,
    };

    items[existingIndex] = updated;
    writeTrackedProducts(items);
    return updated;
  }

  const history = newPoint ? [newPoint] : [];
  const stats = computeStats(history, currentLowestPrice);
  const created: TrackedProduct = {
    id,
    query: searchResult.query,
    asin,
    title: searchResult.canonicalTitle,
    imageUrl: searchResult.imageUrl,
    targetPrice: targetPrice && targetPrice > 0 ? targetPrice : undefined,
    currentLowestPrice,
    currentLowestStore,
    currentLowestUrl,
    ...stats,
    isTargetMet: targetPrice && targetPrice > 0 ? currentLowestPrice > 0 && currentLowestPrice <= targetPrice : false,
    offers: searchResult.offers,
    history,
    createdAt: now,
    lastCheckedAt: now,
  };

  items.unshift(created);
  writeTrackedProducts(items);
  return created;
}

export async function removeTrackedProduct(id: string): Promise<TrackedProduct[]> {
  const items = await getTrackedProducts();
  const filtered = items.filter((item) => item.id !== id);
  writeTrackedProducts(filtered);
  return filtered;
}

export async function clearAllTrackedProducts(): Promise<TrackedProduct[]> {
  writeTrackedProducts([]);
  return [];
}

export async function updateTrackedProductTarget(
  id: string,
  targetPrice?: number
): Promise<{ item: TrackedProduct | null; items: TrackedProduct[] }> {
  const items = await getTrackedProducts();
  const index = items.findIndex((item) => item.id === id);
  if (index < 0) {
    return { item: null, items };
  }

  const existing = items[index];
  const validTarget = targetPrice && targetPrice > 0 ? Math.round(targetPrice) : undefined;
  const updated: TrackedProduct = {
    ...existing,
    targetPrice: validTarget,
    isTargetMet: validTarget ? existing.currentLowestPrice > 0 && existing.currentLowestPrice <= validTarget : false,
  };

  items[index] = updated;
  writeTrackedProducts(items);
  return { item: updated, items };
}

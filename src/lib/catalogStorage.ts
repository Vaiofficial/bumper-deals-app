import fs from 'fs';
import path from 'path';
import { StoreOffer } from '@/types/deal';

const DATA_DIR = path.join(process.cwd(), 'data');
const CATALOG_FILE = path.join(DATA_DIR, 'catalog.json');
const MAX_CATALOG_ITEMS = 2000;

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export async function getCatalogOffers(): Promise<StoreOffer[]> {
  try {
    ensureDataDir();
    if (!fs.existsSync(CATALOG_FILE)) {
      return [];
    }
    const raw = fs.readFileSync(CATALOG_FILE, 'utf-8');
    if (!raw.trim()) return [];
    return JSON.parse(raw);
  } catch (error) {
    console.error('Error reading catalog offers:', error);
    return [];
  }
}

export async function upsertCatalogOffers(newOffers: StoreOffer[]): Promise<void> {
  if (!newOffers || newOffers.length === 0) return;
  try {
    ensureDataDir();
    const existing = await getCatalogOffers();
    const map = new Map<string, StoreOffer>();

    for (const item of existing) {
      const key = `${item.store}-${item.title.toLowerCase().slice(0, 60)}`;
      map.set(key, item);
    }

    for (const offer of newOffers) {
      if (!offer.title || !offer.price || offer.price <= 0) continue;
      const key = `${offer.store}-${offer.title.toLowerCase().slice(0, 60)}`;
      map.set(key, offer);
    }

    const merged = Array.from(map.values())
      .sort((a, b) => new Date(b.lastCheckedAt).getTime() - new Date(a.lastCheckedAt).getTime())
      .slice(0, MAX_CATALOG_ITEMS);

    fs.writeFileSync(CATALOG_FILE, JSON.stringify(merged, null, 2), 'utf-8');
  } catch (error) {
    console.error('Error saving catalog offers:', error);
  }
}

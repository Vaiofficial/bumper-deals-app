import { NextRequest, NextResponse } from 'next/server';
import { getProductSuggestions, searchGlobalProductPrices } from '@/lib/globalPriceFinder';
import { extractAsinFromInput } from '@/lib/asinTracker';
import {
  clearAllTrackedProducts,
  getTrackedProducts,
  removeTrackedProduct,
  updateTrackedProductTarget,
  upsertTrackedProductFromSearch,
} from '@/lib/trackedProductsStorage';
import { GlobalSearchResult } from '@/types/deal';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const suggest = searchParams.get('suggest');
    if (suggest !== null) {
      const suggestions = await getProductSuggestions(suggest);
      return NextResponse.json({ success: true, suggestions });
    }
    const items = await getTrackedProducts();
    return NextResponse.json({ success: true, items });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to load tracked products';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action = 'search', query, targetPrice, id, searchResult } = body as {
      action?: 'search' | 'track' | 'refresh' | 'updateTarget';
      query?: string;
      targetPrice?: number;
      id?: string;
      searchResult?: GlobalSearchResult;
    };

    if (action === 'search') {
      if (!query || !query.trim()) {
        return NextResponse.json({ success: false, error: 'Product name, URL, or ASIN is required' }, { status: 400 });
      }
      const result = await searchGlobalProductPrices(query.trim());
      return NextResponse.json({ success: true, result });
    }

    if (action === 'track') {
      const effectiveQuery = query?.trim() || searchResult?.query;
      if (!effectiveQuery) {
        return NextResponse.json({ success: false, error: 'Product query or search result is required' }, { status: 400 });
      }
      const resolvedResult = searchResult || (await searchGlobalProductPrices(effectiveQuery));
      if (resolvedResult.offers.length === 0) {
        return NextResponse.json(
          { success: false, error: 'No live store prices found for this product to track yet. Try a more specific product name.' },
          { status: 404 }
        );
      }

      const asin = extractAsinFromInput(effectiveQuery) || undefined;
      const item = await upsertTrackedProductFromSearch(
        resolvedResult,
        targetPrice ? Number(targetPrice) : undefined,
        asin
      );
      const items = await getTrackedProducts();
      return NextResponse.json({ success: true, item, items });
    }

    if (action === 'refresh') {
      const existing = await getTrackedProducts();
      const targets = id ? existing.filter((p) => p.id === id) : existing;

      if (targets.length === 0) {
        return NextResponse.json({ success: false, error: 'No matching tracked product found' }, { status: 404 });
      }

      let refreshedCount = 0;
      const BATCH_SIZE = 3;
      for (let i = 0; i < targets.length; i += BATCH_SIZE) {
        const batch = targets.slice(i, i + BATCH_SIZE);
        await Promise.all(
          batch.map(async (product) => {
            const lookup = product.asin || product.query;
            const res = await searchGlobalProductPrices(lookup);
            await upsertTrackedProductFromSearch(res, product.targetPrice, product.asin);
            refreshedCount += 1;
          })
        );
      }

      const items = await getTrackedProducts();
      return NextResponse.json({ success: true, refreshedCount, items });
    }

    if (action === 'updateTarget') {
      if (!id) {
        return NextResponse.json({ success: false, error: 'Product ID is required' }, { status: 400 });
      }
      const { item, items } = await updateTrackedProductTarget(id, targetPrice ? Number(targetPrice) : undefined);
      if (!item) {
        return NextResponse.json({ success: false, error: 'Tracked product not found' }, { status: 404 });
      }
      return NextResponse.json({ success: true, item, items });
    }

    return NextResponse.json({ success: false, error: `Unsupported action: ${action}` }, { status: 400 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Request failed';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const all = searchParams.get('all');
    if (all === 'true') {
      const items = await clearAllTrackedProducts();
      return NextResponse.json({ success: true, items });
    }
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ success: false, error: 'ID is required' }, { status: 400 });
    }
    const items = await removeTrackedProduct(id);
    return NextResponse.json({ success: true, items });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Delete failed';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

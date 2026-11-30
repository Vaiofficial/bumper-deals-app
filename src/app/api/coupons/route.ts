import { NextRequest, NextResponse } from 'next/server';
import { CURATED_COUPONS, searchLiveInternetCoupons } from '@/lib/couponVault';
import { getStoredDeals } from '@/lib/storage';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const q = (searchParams.get('q') || '').trim();
    const category = (searchParams.get('category') || 'all').trim().toLowerCase();

    const lowerQ = q.toLowerCase();

    const curatedMatches = CURATED_COUPONS.filter((c) => {
      if (category !== 'all' && c.category !== category) return false;
      if (!lowerQ) return true;
      return (
        c.store.toLowerCase().includes(lowerQ) ||
        c.code.toLowerCase().includes(lowerQ) ||
        c.title.toLowerCase().includes(lowerQ) ||
        c.description.toLowerCase().includes(lowerQ)
      );
    });

    const allDeals = await getStoredDeals();
    const couponDeals = allDeals
      .filter((d) => {
        if (!d.hasCoupon && d.dealType !== 'COUPON') return false;
        if (!lowerQ) return true;
        return (
          d.title.toLowerCase().includes(lowerQ) ||
          d.category.toLowerCase().includes(lowerQ) ||
          (d.couponText && d.couponText.toLowerCase().includes(lowerQ))
        );
      })
      .slice(0, 24);

    const internetCoupons = await searchLiveInternetCoupons(q || 'India online shopping');

    return NextResponse.json({
      success: true,
      curated: curatedMatches,
      internet: internetCoupons,
      productDeals: couponDeals,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error?.message || 'Failed to load coupons' },
      { status: 500 }
    );
  }
}

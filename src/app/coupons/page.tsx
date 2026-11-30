import { SubpageHeader } from '@/components/SubpageHeader';
import { CouponsVault } from '@/components/CouponsVault';

export const metadata = {
  title: 'Coupon & Promo Code Vault | DropVault',
  description:
    'Discover verified coupon codes, store promo offers, and live internet discounts across Amazon, Flipkart, Myntra, Ajio, Swiggy, Croma, and more.',
};

export default function CouponsPage() {
  return (
    <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0B0F19] text-stone-900 dark:text-stone-100">
      <SubpageHeader variant="coupons" />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <CouponsVault />
      </main>
    </div>
  );
}

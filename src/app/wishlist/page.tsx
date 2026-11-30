import { WishlistTracker } from '@/components/WishlistTracker';
import { SubpageHeader } from '@/components/SubpageHeader';

export default function WishlistPage() {
  return (
    <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0B0F19] text-stone-900 dark:text-stone-100">
      <SubpageHeader variant="wishlist" />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <WishlistTracker />
      </main>
    </div>
  );
}

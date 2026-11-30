import Link from 'next/link';
import { ArrowLeft, Globe } from 'lucide-react';
import { GlobalPriceTracker } from '@/components/GlobalPriceTracker';

interface TrackerPageProps {
  searchParams: Promise<{ q?: string }>;
}

export default async function TrackerPage({ searchParams }: TrackerPageProps) {
  const params = await searchParams;
  const initialQuery = params?.q || '';

  return (
    <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0B0F19] text-stone-900 dark:text-stone-100">
      <header className="sticky top-0 z-40 backdrop-blur-xl bg-[#FAF9F6]/85 dark:bg-[#0B0F19]/85 border-b border-stone-200/80 dark:border-stone-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-xs font-bold text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Live Deals</span>
          </Link>

          <div className="flex items-center gap-2 text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400">
            <Globe className="w-4 h-4" />
            <span>Global Price Tracker</span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <GlobalPriceTracker initialQuery={initialQuery} />
      </main>
    </div>
  );
}

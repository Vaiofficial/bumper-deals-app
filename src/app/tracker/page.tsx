import { GlobalPriceTracker } from '@/components/GlobalPriceTracker';
import { SubpageHeader } from '@/components/SubpageHeader';

interface TrackerPageProps {
  searchParams: Promise<{ q?: string }>;
}

export default async function TrackerPage({ searchParams }: TrackerPageProps) {
  const params = await searchParams;
  const initialQuery = params?.q || '';

  return (
    <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0B0F19] text-stone-900 dark:text-stone-100">
      <SubpageHeader variant="tracker" />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <GlobalPriceTracker initialQuery={initialQuery} />
      </main>
    </div>
  );
}

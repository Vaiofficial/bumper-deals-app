import React from 'react';
import { getStoredDeals } from '@/lib/storage';
import { getCatalogOffers } from '@/lib/catalogStorage';
import DealsClientView from '../DealsClientView';
import { CategoryId } from '@/types/deal';

export const dynamic = 'force-dynamic';

interface DealsPageProps {
  searchParams: Promise<{ category?: string; intent?: string; q?: string }>;
}

export default async function DealsPage({ searchParams }: DealsPageProps) {
  const [initialDeals, catalogOffers] = await Promise.all([
    getStoredDeals(),
    getCatalogOffers(),
  ]);
  const params = await searchParams;

  return (
    <DealsClientView
      initialDeals={initialDeals}
      catalogOffers={catalogOffers}
      mode="deals"
      initialCategory={(params?.category as CategoryId) || 'ALL'}
      initialIntent={params?.intent || 'all'}
      initialQuery={params?.q || ''}
    />
  );
}

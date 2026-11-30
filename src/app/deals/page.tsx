import React from 'react';
import { getStoredDeals } from '@/lib/storage';
import DealsClientView from '../DealsClientView';
import { CategoryId } from '@/types/deal';

export const dynamic = 'force-dynamic';

interface DealsPageProps {
  searchParams: Promise<{ category?: string; intent?: string; q?: string }>;
}

export default async function DealsPage({ searchParams }: DealsPageProps) {
  const initialDeals = await getStoredDeals();
  const params = await searchParams;

  return (
    <DealsClientView
      initialDeals={initialDeals}
      mode="deals"
      initialCategory={(params?.category as CategoryId) || 'ALL'}
      initialIntent={params?.intent || 'all'}
      initialQuery={params?.q || ''}
    />
  );
}

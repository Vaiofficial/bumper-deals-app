import { searchGlobalProductPrices } from '@/lib/globalPriceFinder';
import { upsertCatalogOffers } from '@/lib/catalogStorage';
import { StoreOffer } from '@/types/deal';

const EVERGREEN_QUERIES = [
  'washing machine front load',
  'refrigerator double door',
  'face moisturizer cream',
  'deodorant perfume men women',
  'tiffin lunch box steel',
  'face wash cleanser',
  'shampoo hair care',
  'electric toothbrush',
  'bath soap body wash',
  'washing liquid detergent',
  'study table office chair',
  'computer monitor ips',
  'wireless keyboard mouse',
  'inkjet printer wifi',
  'wifi router dual band',
  '4k smart tv',
  'inverter split air conditioner',
  'microwave oven',
  'water purifier ro',
  'power bank 20000mah',
  'android tablet ipad',
  'bluetooth speaker portable',
  'smartwatch amoled',
  'wireless earbuds anc',
  'running shoes sneakers',
  'trolley luggage bag',
  'samsonite american tourister trolley',
  'dumbbells yoga mat',
  'whey protein shaker bottle',
  'gym gloves skipping rope',
  'camping tent bicycle outdoor',
  'instant coffee green tea',
  'olive oil cow ghee',
  'dark chocolate peanut butter oats',
  'bosch power drill tool kit',
  'car dashcam tyre inflator',
  'full face helmet riding gloves',
];

export async function seedEvergreenCatalog(maxQueries = EVERGREEN_QUERIES.length): Promise<number> {
  const queries = EVERGREEN_QUERIES.slice(0, maxQueries);
  const collected: StoreOffer[] = [];

  const BATCH_SIZE = 3;
  for (let i = 0; i < queries.length; i += BATCH_SIZE) {
    const batch = queries.slice(i, i + BATCH_SIZE);
    const results = await Promise.allSettled(
      batch.map((q) => searchGlobalProductPrices(q))
    );

    for (const res of results) {
      if (res.status === 'fulfilled' && res.value.offers.length > 0) {
        const withImages = res.value.offers.filter((o) => Boolean(o.imageUrl)).slice(0, 5);
        collected.push(...withImages);
      }
    }
  }

  if (collected.length > 0) {
    await upsertCatalogOffers(collected);
  }

  return collected.length;
}

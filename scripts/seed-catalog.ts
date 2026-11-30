import { seedEvergreenCatalog } from '../src/lib/catalogSeeder';
import { getCatalogOffers } from '../src/lib/catalogStorage';

async function main() {
  console.log(`[Catalog Seeder] Starting evergreen catalog seed at ${new Date().toISOString()}...`);
  const added = await seedEvergreenCatalog();
  const total = await getCatalogOffers();
  console.log(`[Catalog Seeder] Collected ${added} offers. Total evergreen catalog items: ${total.length}`);
}

main().catch((err) => {
  console.error('[Catalog Seeder] Fatal error:', err);
  process.exit(1);
});

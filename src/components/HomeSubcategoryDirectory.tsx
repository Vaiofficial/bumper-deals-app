'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { ArrowRight, Award, BadgePercent, Flame, Grid, Zap } from 'lucide-react';
import { CategoryId, DealItem } from '@/types/deal';
import { useLanguage } from '@/context/LanguageContext';

interface HomeSubcategoryDirectoryProps {
  deals: DealItem[];
}

interface SubcategoryItem {
  labelEn: string;
  labelHi: string;
  query: string;
  categoryId: CategoryId;
  keywords: string[];
  excludeKeywords?: string[];
  minPrice?: number;
}

interface DirectoryGroupConfig {
  id: string;
  titleEn: string;
  titleHi: string;
  categoryId: CategoryId;
  subcategories: SubcategoryItem[];
}

const DIRECTORY_GROUPS: DirectoryGroupConfig[] = [
  {
    id: 'mobiles-electronics',
    titleEn: 'Mobiles & Electronics Categories',
    titleHi: 'मोबाइल और इलेक्ट्रॉनिक्स श्रेणियां',
    categoryId: 'MOBILES',
    subcategories: [
      { labelEn: 'Smartphones', labelHi: 'स्मार्टफोन', query: 'smartphone', categoryId: 'MOBILES', keywords: ['smartphone', '5g', 'iphone', 'galaxy', 'redmi', 'oneplus', 'poco'], excludeKeywords: ['holder', 'stand', 'adapter', 'cable', 'cover', 'case', 'glass', 'charger', 'power bank', 'earbuds', 'tablet'], minPrice: 5000 },
      { labelEn: 'Smartwatches', labelHi: 'स्मार्टवॉच', query: 'smartwatch', categoryId: 'SMART_HOME_WATCHES', keywords: ['smartwatch', 'smart watch'], excludeKeywords: ['earbuds', 'strap', 'cable', 'glass', 'smartphone', '5g', 'tablet'], minPrice: 800 },
      { labelEn: 'Earphones & Headphones', labelHi: 'ईयरफोन और हेडफोन', query: 'earbuds headphones', categoryId: 'AUDIO_HEADPHONES', keywords: ['earbud', 'headphone', 'earphone', 'tws', 'neckband', 'headset'], excludeKeywords: ['cleaning', 'cleaner', 'brush', 'kit', 'case', 'cover', 'power bank', 'powerbank', 'mah', 'charger', 'speaker'], minPrice: 400 },
      { labelEn: 'Bluetooth Speakers', labelHi: 'ब्लूटूथ स्पीकर', query: 'bluetooth speaker', categoryId: 'AUDIO_HEADPHONES', keywords: ['bluetooth speaker', 'portable speaker', 'soundbar', 'jbl', 'marshall'], excludeKeywords: ['earbuds', 'cleaning', 'cover'], minPrice: 400 },
      { labelEn: 'Power Banks', labelHi: 'पावर बैंक', query: 'powerbank', categoryId: 'MOBILES', keywords: ['powerbank', 'power bank', 'mah'], excludeKeywords: ['cover', 'pouch', 'cable only'], minPrice: 400 },
      { labelEn: 'Tablets', labelHi: 'टैबलेट', query: 'tablet', categoryId: 'LAPTOPS_COMPUTERS', keywords: ['tablet', 'ipad', 'galaxy tab', 'xiaomi pad'], excludeKeywords: ['cover', 'case', 'glass', 'stand', 'holder', 'washing', 'detergent', 'pen'], minPrice: 6000 },
    ],
  },
  {
    id: 'laptops-computers',
    titleEn: 'Laptops & Computers Categories',
    titleHi: 'लैपटॉप और कंप्यूटर श्रेणियां',
    categoryId: 'LAPTOPS_COMPUTERS',
    subcategories: [
      { labelEn: 'Laptops', labelHi: 'लैपटॉप', query: 'laptop', categoryId: 'LAPTOPS_COMPUTERS', keywords: ['laptop', 'macbook', 'notebook', 'ideapad', 'vivobook'], excludeKeywords: ['cleaning', 'cleaner', 'brush', 'stand', 'tabletop', 'sleeve', 'bag', 'kit', 'cooling pad'], minPrice: 15000 },
      { labelEn: 'Monitors', labelHi: 'मॉनिटर', query: 'monitor', categoryId: 'LAPTOPS_COMPUTERS', keywords: ['monitor', 'ips display', 'curved monitor', 'gaming monitor'], excludeKeywords: ['stand', 'arm', 'mount', 'cable', 'cleaning', 'bp monitor', 'blood pressure'], minPrice: 4000 },
      { labelEn: 'Computer Keyboards', labelHi: 'कंप्यूटर कीबोर्ड', query: 'keyboard', categoryId: 'LAPTOPS_COMPUTERS', keywords: ['keyboard', 'mechanical keyboard', 'wireless keyboard'], excludeKeywords: ['cleaning', 'cleaner', 'brush', 'kit', 'cover', 'skin'], minPrice: 300 },
      { labelEn: 'Computer Mouse', labelHi: 'कंप्यूटर माउस', query: 'mouse', categoryId: 'LAPTOPS_COMPUTERS', keywords: ['wireless mouse', 'gaming mouse', 'optical mouse', 'logitech mouse'], excludeKeywords: ['pad', 'mat', 'cleaning', 'brush'], minPrice: 200 },
      { labelEn: 'Printers', labelHi: 'प्रिंटर', query: 'printer', categoryId: 'LAPTOPS_COMPUTERS', keywords: ['printer', 'inkjet', 'laser printer', 'ecotank', 'epson', 'canon'], excludeKeywords: ['ink bottle', 'cartridge', 'paper', 'cable', 'cover'], minPrice: 2500 },
      { labelEn: 'WiFi Routers & SSD', labelHi: 'वाईफ़ाई राउटर और SSD', query: 'router ssd', categoryId: 'LAPTOPS_COMPUTERS', keywords: ['wifi router', 'dual band router', 'nvme ssd', 'portable ssd', 'sandisk'], excludeKeywords: ['enclosure', 'case', 'cable', 'adapter'], minPrice: 500 },
    ],
  },
  {
    id: 'tvs-appliances',
    titleEn: 'TVs & Appliances Categories',
    titleHi: 'टीवी और बड़े उपकरण श्रेणियां',
    categoryId: 'TVS_APPLIANCES',
    subcategories: [
      { labelEn: '4K Smart TVs', labelHi: '4K स्मार्ट टीवी', query: 'smart tv', categoryId: 'TVS_APPLIANCES', keywords: ['smart tv', '4k', 'qled', 'google tv'], excludeKeywords: ['remote', 'stand', 'mount', 'cover', 'cleaner', 'cable'], minPrice: 7000 },
      { labelEn: 'Washing Machines', labelHi: 'वॉशिंग मशीन', query: 'washing machine', categoryId: 'TVS_APPLIANCES', keywords: ['washing machine', 'front load', 'top load', 'semi automatic'], excludeKeywords: ['cleaner', 'descaling', 'liquid', 'cover', 'stand', 'pipe', 'tablet'], minPrice: 6000 },
      { labelEn: 'Refrigerators', labelHi: 'रेफ्रिजरेटर', query: 'refrigerator', categoryId: 'TVS_APPLIANCES', keywords: ['refrigerator', 'double door', 'single door', 'direct cool', 'frost free'], excludeKeywords: ['storage', 'container', 'box', 'tray', 'mat', 'cover', 'stand'], minPrice: 8000 },
      { labelEn: 'Air Conditioners', labelHi: 'एयर कंडीशनर', query: 'air conditioner', categoryId: 'TVS_APPLIANCES', keywords: ['split ac', 'inverter ac', 'air conditioner', 'voltas', 'daikin'], excludeKeywords: ['cover', 'remote', 'stand', 'pipe', 'cleaner', 'stabilizer'], minPrice: 18000 },
      { labelEn: 'Microwaves & Ovens', labelHi: 'माइक्रोवेव और ओवन', query: 'microwave', categoryId: 'TVS_APPLIANCES', keywords: ['microwave', 'convection', 'oven toaster', 'otg'], excludeKeywords: ['cover', 'stand', 'bowl', 'rack', 'gloves'], minPrice: 3000 },
      { labelEn: 'Water Purifiers', labelHi: 'वॉटर प्यूरीफायर', query: 'purifier', categoryId: 'TVS_APPLIANCES', keywords: ['water purifier', 'ro+uv', 'kent', 'aquaguard', 'pureit'], excludeKeywords: ['filter kit', 'candle', 'pipe', 'membrane'], minPrice: 4000 },
    ],
  },
  {
    id: 'home-kitchen',
    titleEn: 'Home & Kitchen Categories',
    titleHi: 'होम और किचन श्रेणियां',
    categoryId: 'HOME_KITCHEN',
    subcategories: [
      { labelEn: 'Kitchen Appliances', labelHi: 'किचन उपकरण', query: 'kitchen appliances', categoryId: 'HOME_KITCHEN', keywords: ['mixer grinder', 'air fryer', 'electric kettle', 'prestige', 'philips'], excludeKeywords: ['hook', 'garbage', 'tap', 'cleaning'], minPrice: 400 },
      { labelEn: 'Cookware Sets', labelHi: 'कुकवेयर सेट', query: 'cookware', categoryId: 'HOME_KITCHEN', keywords: ['cookware', 'non stick', 'kadai', 'pressure cooker', 'wonderchef'], excludeKeywords: ['brush', 'sponge', 'holder', 'rack'], minPrice: 300 },
      { labelEn: 'Tiffin & Bottles', labelHi: 'टिफिन और बोतल', query: 'tiffin bottle', categoryId: 'HOME_KITCHEN', keywords: ['tiffin', 'lunch box', 'water bottle', 'thermosteel', 'flask'], excludeKeywords: ['cleaner', 'cleaning', 'spray', 'brush', 'cookware'], minPrice: 150 },
      { labelEn: 'Home Storage', labelHi: 'होम स्टोरेज', query: 'storage', categoryId: 'HOME_KITCHEN', keywords: ['storage container', 'organizer', 'wardrobe', 'shoe rack'], excludeKeywords: ['garbage', 'cleaning', 'ssd'], minPrice: 200 },
      { labelEn: 'Furniture & Desks', labelHi: 'फर्नीचर और डेस्क', query: 'chair table', categoryId: 'HOME_KITCHEN', keywords: ['office chair', 'study table', 'work desk', 'bookshelf', 'furniture'], excludeKeywords: ['cleaning', 'brush', 'tap', 'kit'], minPrice: 700 },
      { labelEn: 'Fans & Lighting', labelHi: 'पंखे और लाइटिंग', query: 'fan light', categoryId: 'HOME_KITCHEN', keywords: ['ceiling fan', 'table fan', 'desk lamp', 'led bulb', 'crompton', 'orient'], excludeKeywords: ['laptop', 'cooling pad'], minPrice: 250 },
    ],
  },
  {
    id: 'fashion-footwear',
    titleEn: 'Fashion & Footwear Categories',
    titleHi: 'फैशन और फुटवियर श्रेणियां',
    categoryId: 'FASHION',
    subcategories: [
      { labelEn: 'Running Shoes', labelHi: 'रनिंग शूज़', query: 'running shoes', categoryId: 'FASHION', keywords: ['running shoes', 'sports shoes', 'campus', 'asian', 'sparx'], excludeKeywords: ['rack', 'polish', 'lace', 'bag'], minPrice: 300 },
      { labelEn: 'Sneakers & Casuals', labelHi: 'स्नीकर्स', query: 'sneakers', categoryId: 'FASHION', keywords: ['sneaker', 'puma', 'adidas', 'nike', 'skechers'], excludeKeywords: ['rack', 'polish', 'cleaner', 'socks'], minPrice: 400 },
      { labelEn: 'Clogs & Sandals', labelHi: 'क्लॉग्स और सैंडल', query: 'crocs sandals', categoryId: 'FASHION', keywords: ['crocs', 'clog', 'sandal', 'slipper', 'bata'], excludeKeywords: ['sock', 'rack'], minPrice: 200 },
      { labelEn: 'Jackets & Hoodies', labelHi: 'जैकेट और हुडी', query: 'jacket hoodie', categoryId: 'FASHION', keywords: ['jacket', 'hoodie', 'sweatshirt', 'winter wear'], excludeKeywords: ['cover', 'laptop'], minPrice: 350 },
      { labelEn: 'Shirts & T-Shirts', labelHi: 'शर्ट और टी-शर्ट', query: 'shirt tshirt', categoryId: 'FASHION', keywords: ['polo t-shirt', 'cotton shirt', 't-shirt', 'formal shirt'], excludeKeywords: ['hanger', 'rack'], minPrice: 250 },
      { labelEn: 'Analog Watches', labelHi: 'एनालॉग घड़ियां', query: 'watch', categoryId: 'FASHION', keywords: ['analog watch', 'titan', 'fossil', 'casio', 'timex', 'fastrack'], excludeKeywords: ['smartwatch', 'smart watch', 'strap'], minPrice: 500 },
    ],
  },
  {
    id: 'beauty-grooming',
    titleEn: 'Beauty & Grooming Categories',
    titleHi: 'ब्यूटी और ग्रूमिंग श्रेणियां',
    categoryId: 'BEAUTY_GROOMING',
    subcategories: [
      { labelEn: 'Face Wash', labelHi: 'फेस वॉश', query: 'face wash', categoryId: 'BEAUTY_GROOMING', keywords: ['face wash', 'facewash', 'facial cleanser'], excludeKeywords: ['dish', 'wire', 'kitchen', 'shampoo'] },
      { labelEn: 'Moisturizers', labelHi: 'मॉइस्चराइज़र', query: 'moisturizer', categoryId: 'BEAUTY_GROOMING', keywords: ['moisturizer', 'moisturiser', 'face cream', 'sunscreen'], excludeKeywords: ['dog', 'pet', 'kitchen', 'shampoo'] },
      { labelEn: 'Deodorants & Perfumes', labelHi: 'डिओडोरेंट और परफ्यूम', query: 'perfume deodorant', categoryId: 'BEAUTY_GROOMING', keywords: ['perfume', 'deodorant', 'eau de parfum', 'body spray'], excludeKeywords: ['dog', 'pet', 'cat', 'car', 'room'] },
      { labelEn: 'Shampoo & Haircare', labelHi: 'शैंपू और हेयरकेयर', query: 'shampoo', categoryId: 'BEAUTY_GROOMING', keywords: ['shampoo', 'hair conditioner', 'hair oil', 'hair serum'], excludeKeywords: ['towel', 'cap', 'brush'] },
      { labelEn: 'Trimmers & Shavers', labelHi: 'ट्रिमर और शेवर', query: 'trimmer', categoryId: 'BEAUTY_GROOMING', keywords: ['beard trimmer', 'trimmer', 'electric shaver', 'philips'], excludeKeywords: ['dog', 'pet', 'mixer', 'kettle'], minPrice: 400 },
      { labelEn: 'Soaps & Body Wash', labelHi: 'साबुन और बॉडी वॉश', query: 'soap body wash', categoryId: 'BEAUTY_GROOMING', keywords: ['bathing soap', 'soap bar', 'body wash', 'shower gel', 'pears soap'], excludeKeywords: ['rack', 'hook', 'holder', 'washing machine'] },
    ],
  },
  {
    id: 'luggage-bags',
    titleEn: 'Luggage & Travel Categories',
    titleHi: 'लगेज और ट्रैवल श्रेणियां',
    categoryId: 'LUGGAGE_BAGS',
    subcategories: [
      { labelEn: 'Trolley Bags', labelHi: 'ट्रॉली बैग', query: 'trolley bag', categoryId: 'LUGGAGE_BAGS', keywords: ['trolley', 'luggage', 'suitcase'], excludeKeywords: ['garbage', 'cover only', 'lock'], minPrice: 1000 },
      { labelEn: 'Laptop Backpacks', labelHi: 'लैपटॉप बैकपैक', query: 'backpack', categoryId: 'LUGGAGE_BAGS', keywords: ['laptop backpack', 'backpack', 'rucksack'], excludeKeywords: ['garbage', 'laundry', 'cover'], minPrice: 350 },
      { labelEn: 'Mokobara Bags', labelHi: 'मोकोबारा बैग्स', query: 'mokobara', categoryId: 'LUGGAGE_BAGS', keywords: ['mokobara'], minPrice: 1000 },
      { labelEn: 'Safari & Skybags', labelHi: 'सफारी और स्काईबैग्स', query: 'safari skybags', categoryId: 'LUGGAGE_BAGS', keywords: ['safari', 'skybags', 'aristocrat'], excludeKeywords: ['garbage', 'cover'], minPrice: 500 },
      { labelEn: 'Duffel Bags', labelHi: 'डफल बैग', query: 'duffel bag', categoryId: 'LUGGAGE_BAGS', keywords: ['duffel', 'duffle', 'gym bag', 'travel bag'], excludeKeywords: ['garbage', 'saree'], minPrice: 300 },
      { labelEn: 'Samsonite & Premium', labelHi: 'प्रीमियम लगेज', query: 'samsonite', categoryId: 'LUGGAGE_BAGS', keywords: ['samsonite', 'american tourister', 'delsey'], minPrice: 1000 },
    ],
  },
  {
    id: 'sports-fitness',
    titleEn: 'Fitness & Sports Categories',
    titleHi: 'फिटनेस और स्पोर्ट्स श्रेणियां',
    categoryId: 'SPORTS_FITNESS',
    subcategories: [
      { labelEn: 'Dumbbells & Weights', labelHi: 'डम्बल और वेट्स', query: 'dumbbell', categoryId: 'SPORTS_FITNESS', keywords: ['dumbbell', 'home gym', 'kettlebell'], minPrice: 300 },
      { labelEn: 'Yoga Mats', labelHi: 'योगा मैट', query: 'yoga mat', categoryId: 'SPORTS_FITNESS', keywords: ['yoga mat', 'exercise mat'], excludeKeywords: ['dumbbell', 'kettlebell'], minPrice: 200 },
      { labelEn: 'Badminton & Cricket', labelHi: 'बैडमिंटन और क्रिकेट', query: 'badminton cricket', categoryId: 'SPORTS_FITNESS', keywords: ['badminton', 'cricket bat', 'shuttlecock', 'racquet'], minPrice: 200 },
      { labelEn: 'Gym Accessories', labelHi: 'जिम एक्सेसरीज', query: 'gym', categoryId: 'SPORTS_FITNESS', keywords: ['gym gloves', 'skipping rope', 'resistance band', 'push up'], excludeKeywords: ['dumbbell'], minPrice: 150 },
      { labelEn: 'Protein & Shakers', labelHi: 'प्रोटीन और शेकर', query: 'protein', categoryId: 'SPORTS_FITNESS', keywords: ['whey protein', 'protein powder', 'shaker bottle', 'shaker'], minPrice: 200 },
      { labelEn: 'Outdoor Gear', labelHi: 'आउटडोर गियर', query: 'outdoor', categoryId: 'SPORTS_FITNESS', keywords: ['bicycle', 'camping tent', 'wildcraft', 'trekking'], minPrice: 400 },
    ],
  },
  {
    id: 'grocery-essentials',
    titleEn: 'Grocery & Daily Essentials Categories',
    titleHi: 'ग्रॉसरी और दैनिक ज़रूरतें श्रेणियां',
    categoryId: 'GROCERY',
    subcategories: [
      { labelEn: 'Detergents & Laundry', labelHi: 'डिटर्जेंट और लॉन्ड्री', query: 'detergent', categoryId: 'GROCERY', keywords: ['detergent', 'surf excel', 'ariel', 'laundry liquid', 'matic liquid'], excludeKeywords: ['laptop', 'keyboard', 'brush', 'collagen'] },
      { labelEn: 'Dry Fruits & Nuts', labelHi: 'ड्राई फ्रूट्स', query: 'dry fruits', categoryId: 'GROCERY', keywords: ['almond', 'cashew', 'dry fruit', 'raisin', 'walnut'] },
      { labelEn: 'Coffee & Tea', labelHi: 'कॉफ़ी और चाय', query: 'coffee tea', categoryId: 'GROCERY', keywords: ['instant coffee', 'green tea', 'coffee powder', 'tea leaves'], excludeKeywords: ['mug', 'cup', 'table', 'kettle'] },
      { labelEn: 'Cooking Oils & Ghee', labelHi: 'कुकिंग ऑयल और घी', query: 'oil ghee', categoryId: 'GROCERY', keywords: ['olive oil', 'cow ghee', 'mustard oil', 'cooking oil'], excludeKeywords: ['hair oil', 'essential oil'] },
      { labelEn: 'Snacks & Chocolates', labelHi: 'स्नैक्स और चॉकलेट', query: 'chocolate snacks', categoryId: 'GROCERY', keywords: ['dark chocolate', 'rolled oats', 'peanut butter', 'almond butter'], excludeKeywords: ['soap', 'lotion', 'board game', 'toy', 'game'] },
      { labelEn: 'Household Cleaners', labelHi: 'हाउसहोल्ड क्लीनर', query: 'cleaner', categoryId: 'GROCERY', keywords: ['floor cleaner', 'harpic', 'lizol', 'disinfectant'], excludeKeywords: ['laptop', 'keyboard', 'screen'] },
    ],
  },
  {
    id: 'tools-auto-books',
    titleEn: 'Tools, Auto & Books Categories',
    titleHi: 'टूल्स, ऑटो और किताबें श्रेणियां',
    categoryId: 'HOME_IMPROVEMENT',
    subcategories: [
      { labelEn: 'Power Drills & Tools', labelHi: 'पावर ड्रिल और टूल्स', query: 'drill tools', categoryId: 'HOME_IMPROVEMENT', keywords: ['drill machine', 'power drill', 'tool kit', 'wrench', 'screwdriver'], excludeKeywords: ['no-drill', 'no drill', 'bathroom', 'shelf', 'rack'], minPrice: 300 },
      { labelEn: 'Bathroom & Hardware', labelHi: 'बाथरूम और हार्डवेयर', query: 'bathroom hardware', categoryId: 'HOME_IMPROVEMENT', keywords: ['faucet', 'shower head', 'door lock', 'bathroom shelf'], minPrice: 200 },
      { labelEn: 'Car Accessories', labelHi: 'कार एक्सेसरीज', query: 'car', categoryId: 'AUTOMOTIVE', keywords: ['dashcam', 'tyre inflator', 'car vacuum', 'car charger'], excludeKeywords: ['balaclava', 'helmet'], minPrice: 250 },
      { labelEn: 'Helmets & Riding', labelHi: 'हेलमेट और राइडिंग', query: 'helmet', categoryId: 'AUTOMOTIVE', keywords: ['full face helmet', 'helmet', 'riding gloves'], excludeKeywords: ['balaclava', 'mask', 'dust cover', 'cover of'], minPrice: 500 },
      { labelEn: 'Toys & Board Games', labelHi: 'खिलौने और गेम्स', query: 'toys games', categoryId: 'TOYS_GAMES', keywords: ['lego', 'board game', 'puzzle', 'building blocks'], minPrice: 150 },
      { labelEn: 'Bestseller Books', labelHi: 'बेस्टसेलर किताबें', query: 'books', categoryId: 'BOOKS', keywords: ['paperback', 'hardcover', 'atomic habits', 'novel'], minPrice: 100 },
    ],
  },
];

export function HomeSubcategoryDirectory({ deals }: HomeSubcategoryDirectoryProps) {
  const { language } = useLanguage();

  const getProxiedImageUrl = (url?: string) => {
    if (!url) return '';
    if (url.startsWith('https://m.media-amazon.com/')) {
      return `/api/image-proxy?url=${encodeURIComponent(url)}`;
    }
    return url;
  };

  const formatINR = (num: number) => '₹' + Math.round(num).toLocaleString('en-IN');

  const populatedGroups = useMemo(() => {
    return DIRECTORY_GROUPS.map((group) => {
      const enrichedSubs = group.subcategories.map((sub) => {
        const keywordMatch = deals.find((d) => {
          if (!d.imageUrl) return false;
          if (sub.minPrice && d.currentPrice < sub.minPrice) return false;
          const lower = d.title.toLowerCase();
          if (sub.excludeKeywords?.some((ex) => lower.includes(ex))) return false;
          return sub.keywords.some((kw) => lower.includes(kw));
        });
        const fallback = deals.find((d) => {
          if (!d.imageUrl || d.category !== sub.categoryId) return false;
          if (sub.minPrice && d.currentPrice < sub.minPrice) return false;
          const lower = d.title.toLowerCase();
          if (sub.excludeKeywords?.some((ex) => lower.includes(ex))) return false;
          return true;
        });
        const match = keywordMatch || fallback || null;
        return { ...sub, match };
      });

      const discounts = enrichedSubs
        .map((s) => s.match?.discountPercentage || 0)
        .filter((d) => d > 0);
      const maxDiscount = discounts.length > 0 ? Math.max(...discounts) : 50;

      return { ...group, subcategories: enrichedSubs, maxDiscount };
    });
  }, [deals]);

  return (
    <section aria-label="All Shopping Subcategories" className="space-y-6 mb-12">
      {populatedGroups.map((group) => (
        <div
          key={group.id}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-stone-200/85 via-slate-200/65 to-stone-200/80 dark:from-stone-800/85 dark:via-slate-900/80 dark:to-stone-800/75 border border-stone-300/90 dark:border-stone-700/80 p-4 sm:p-6 shadow-vault"
        >
          {/* Minimal Top-Right DropVault Watermark */}
          <div
            aria-hidden="true"
            className="pointer-events-none select-none absolute top-4 right-5 flex items-center gap-1.5 text-stone-900/[0.06] dark:text-stone-100/[0.05]"
          >
            <Zap className="w-7 h-7 fill-current" />
            <span className="font-black tracking-tight text-xl">DropVault</span>
          </div>

          {/* Container Header */}
          <div className="relative z-10 mb-5">
            <div className="flex flex-wrap items-center gap-3 pr-28">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-sm sm:text-base font-extrabold tracking-tight bg-stone-900 dark:bg-white text-white dark:text-stone-950 shadow-sm">
                <Grid className="w-4 h-4 text-orange-400 dark:text-orange-600 shrink-0" />
                <span>{language === 'hi' ? `${group.maxDiscount}% तक छूट` : `Up to ${group.maxDiscount}% Off`}</span>
              </span>
              <h3 className="text-xl sm:text-2xl font-black tracking-tight text-stone-950 dark:text-white">
                {language === 'hi' ? group.titleHi : group.titleEn}
              </h3>
            </div>

            {/* Designer Trust Pill Bar */}
            <div className="mt-3 inline-flex flex-wrap items-center gap-2 sm:gap-3 px-3.5 py-1.5 rounded-2xl bg-white/90 dark:bg-stone-950/70 border border-stone-200/90 dark:border-stone-800 shadow-2xs">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-800 dark:text-stone-200">
                <span className="w-5 h-5 rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 flex items-center justify-center">
                  <Award className="w-3.5 h-3.5" />
                </span>
                <span>{language === 'hi' ? 'टॉप ब्रांड्स' : 'Top Brands'}</span>
              </span>

              <span className="w-1 h-1 rounded-full bg-stone-300 dark:bg-stone-700" />

              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-800 dark:text-stone-200">
                <span className="w-5 h-5 rounded-lg bg-orange-500/15 text-orange-600 dark:text-orange-400 flex items-center justify-center">
                  <Flame className="w-3.5 h-3.5" />
                </span>
                <span>{language === 'hi' ? 'टॉप ड्रॉप्स' : 'Top Drops'}</span>
              </span>

              <span className="w-1 h-1 rounded-full bg-stone-300 dark:bg-stone-700" />

              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-800 dark:text-stone-200">
                <span className="w-5 h-5 rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                  <BadgePercent className="w-3.5 h-3.5" />
                </span>
                <span>{language === 'hi' ? 'टॉप बचत' : 'Top Savings'}</span>
              </span>
            </div>
          </div>

          {/* 6 Subcategory Cards */}
          <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {group.subcategories.map((sub) => (
              <Link
                key={sub.labelEn}
                href={`/deals?category=${encodeURIComponent(sub.categoryId)}&q=${encodeURIComponent(sub.query)}`}
                className="group rounded-2xl bg-white dark:bg-stone-950/85 border border-stone-200/80 dark:border-stone-800 p-3 flex flex-col justify-between shadow-2xs hover:shadow-md hover:-translate-y-0.5 hover:border-stone-400 dark:hover:border-stone-600 transition-all"
              >
                <div>
                  <div className="relative aspect-square w-full rounded-xl bg-white p-2 overflow-hidden mb-2.5 border border-stone-100">
                    {sub.match?.imageUrl ? (
                      <img
                        src={getProxiedImageUrl(sub.match.imageUrl)}
                        alt={sub.labelEn}
                        className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-stone-300">
                        <Grid className="w-6 h-6" />
                      </div>
                    )}
                    {sub.match?.discountPercentage ? (
                      <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-md text-[10px] font-mono font-extrabold bg-stone-900 text-white">
                        -{sub.match.discountPercentage}%
                      </span>
                    ) : null}
                  </div>

                  <p className="text-xs font-extrabold text-stone-900 dark:text-white line-clamp-1 group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors">
                    {language === 'hi' ? sub.labelHi : sub.labelEn}
                  </p>
                </div>

                <div className="mt-1.5 flex items-center justify-between text-[11px] font-mono">
                  {sub.match ? (
                    <span className="font-bold text-emerald-700 dark:text-emerald-400">
                      {language === 'hi' ? `${formatINR(sub.match.currentPrice)} से` : `From ${formatINR(sub.match.currentPrice)}`}
                    </span>
                  ) : (
                    <span className="text-stone-400">{language === 'hi' ? 'डील्स देखें' : 'Explore'}</span>
                  )}
                  <ArrowRight className="w-3 h-3 text-stone-400 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </Link>
            ))}
          </div>

          {/* Bottom View All CTA */}
          <div className="relative z-10 mt-4 flex justify-end">
            <Link
              href={`/deals?category=${encodeURIComponent(group.categoryId)}`}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 dark:bg-white dark:hover:bg-stone-200 text-white dark:text-stone-950 text-xs font-bold shadow-xs transition"
            >
              <span>{language === 'hi' ? 'सभी देखें' : 'View All'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      ))}
    </section>
  );
}

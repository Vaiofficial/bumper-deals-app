'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { CategoryId } from '@/types/deal';

export type AppLanguage = 'en' | 'hi';

export interface Translations {
  topBannerMessage: string;
  tagline: string;
  searchPlaceholder: string;
  clear: string;
  scan: string;
  scanning: string;
  globalPrice: string;
  wishlist: string;
  bag: string;
  backToDeals: string;
  intents: Record<string, string>;
  categories: Record<CategoryId, string>;
  metrics: {
    allDrops: string;
    allDropsSub: string;
    verified: string;
    verifiedSub: string;
    coupons: string;
    glitches: string;
  };
  tracker: {
    headerLabel: string;
    badge: string;
    heroTitle: string;
    heroSubtitle: string;
    searchPlaceholder: string;
    targetPlaceholder: string;
    findLowest: string;
    scanningStores: string;
    tryLabel: string;
    reset: string;
    lowestOnWeb: string;
    trackHistory: string;
    addingToTracker: string;
    trackingActive: string;
    buyLowest: string;
    storeComparison: string;
    offersLabel: string;
    visit: string;
    lowestTag: string;
    recommendedSimilar: string;
    compareWeb: string;
    hide: string;
    show: string;
    trackedTitle: string;
    trackedSubtitle: string;
    refreshAll: string;
    refreshingAll: string;
    resetAll: string;
    highest: string;
    average: string;
    lowest: string;
    effectivePriceTitle: string;
    shouldYouBuyNow: string;
    setAlertTitle: string;
    setAlertDesc: string;
    setBtn: string;
    noTrackedTitle: string;
    noTrackedDesc: string;
  };
  wishlistPage: {
    headerLabel: string;
    title: string;
    subtitle: string;
    inputPlaceholder: string;
    targetPlaceholder: string;
    trackItem: string;
    tracking: string;
    trackedSuffix: string;
  };
  modal: {
    priceAudit: string;
    webLowest: string;
    saveToBag: string;
    inVaultBag: string;
    grabDeal: string;
  };
  cart: {
    title: string;
    subtitle: string;
  };
}

const DICTIONARY: Record<AppLanguage, Translations> = {
  en: {
    topBannerMessage: 'Live Price Drops & Cross-Store Lowest Price Finder — Track Any Product Across India',
    tagline: 'Real-Time Deal Intelligence Platform',
    searchPlaceholder: 'Search deals, brands, laptops...',
    clear: 'Clear',
    scan: 'Scan',
    scanning: 'Scanning...',
    globalPrice: 'Global Price',
    wishlist: 'Wishlist',
    bag: 'Bag',
    backToDeals: 'Back to Live Deals',
    intents: {
      all: 'All Drops',
      'under-2999': 'Under ₹2,999',
      'under-999': 'Under ₹999',
      lightning: 'Lightning Drops',
      verified: 'Verified Brands',
      loot: 'Price Glitches (80%+)',
      bank: 'Card Offers',
    },
    categories: {
      ALL: 'All Drops',
      MOBILES: 'Mobiles & Accessories',
      LAPTOPS_COMPUTERS: 'Laptops & Computers',
      TVS_APPLIANCES: 'TVs & Appliances',
      AUDIO_HEADPHONES: 'Audio & ANC',
      SMART_HOME_WATCHES: 'Smartwatches',
      ELECTRONICS: 'Tech & Gadgets',
      LUGGAGE_BAGS: 'Luggage & Backpacks',
      HOME_KITCHEN: 'Home & Kitchen',
      HOME_IMPROVEMENT: 'Tools & Hardware',
      FASHION: 'Fashion & Sneakers',
      BEAUTY_GROOMING: 'Beauty & Fragrances',
      GROCERY: 'Gourmet & Foods',
      SPORTS_FITNESS: 'Fitness & Gym',
      TOYS_GAMES: 'Toys & Board Games',
      AUTOMOTIVE: 'Auto & Riding',
      BOOKS: 'Bestseller Books',
    },
    metrics: {
      allDrops: 'All Drops',
      allDropsSub: 'Live active in database',
      verified: 'Verified',
      verifiedSub: 'Top brand certified',
      coupons: 'Coupons',
      glitches: 'Glitches',
    },
    tracker: {
      headerLabel: 'Global Price Tracker',
      badge: 'CROSS-STORE PRICE INTELLIGENCE',
      heroTitle: 'Find the Lowest Price Anywhere & Track Real History',
      heroSubtitle:
        "Paste any product name, Amazon ASIN, or store URL—even if it isn't listed on BumperDeals. We scan live stores to find the cheapest offer and record price snapshots over time.",
      searchPlaceholder: 'Search any product, ASIN, or paste Amazon / Flipkart URL...',
      targetPlaceholder: 'Target Alert ₹ (optional)',
      findLowest: 'Find Lowest Price',
      scanningStores: 'Scanning Stores...',
      tryLabel: 'Try:',
      reset: 'Reset',
      lowestOnWeb: 'LOWEST PRICE ON WEB',
      trackHistory: 'Track History',
      addingToTracker: 'Adding to Tracker...',
      trackingActive: 'Tracking Active',
      buyLowest: 'Buy Lowest',
      storeComparison: 'Store Price Comparison',
      offersLabel: 'offers',
      visit: 'Visit',
      lowestTag: 'Lowest',
      recommendedSimilar: 'Recommended Similar Products',
      compareWeb: 'Compare Web',
      hide: 'Hide',
      show: 'Show',
      trackedTitle: 'Tracked Products & Price History',
      trackedSubtitle: 'Deep 1M / 3M / 6M price analysis, effective bank-offer pricing & buy-now timing.',
      refreshAll: 'Refresh All Prices',
      refreshingAll: 'Refreshing All...',
      resetAll: 'Reset All',
      highest: 'Highest',
      average: 'Average',
      lowest: 'Lowest',
      effectivePriceTitle: 'Effective Price with Offers',
      shouldYouBuyNow: 'Should you buy this now?',
      setAlertTitle: 'Set Price Drop Alert',
      setAlertDesc: "Not ready to buy now? Set your target price and we'll flag when it drops.",
      setBtn: 'Set',
      noTrackedTitle: 'No tracked products yet',
      noTrackedDesc:
        'Search any product above to find the lowest price across the web, then click "Track History" to monitor price drops over time.',
    },
    wishlistPage: {
      headerLabel: 'Wishlist Price Tracker',
      title: 'Custom Price Drop Wishlist',
      subtitle: 'Paste any Amazon product link or ASIN to track its price',
      inputPlaceholder: 'Amazon URL or ASIN (e.g. B08N5WRWNW or https://amazon.in/dp/...)',
      targetPlaceholder: 'Target Price (₹)',
      trackItem: 'Track Item',
      tracking: 'Tracking...',
      trackedSuffix: 'Tracked',
    },
    modal: {
      priceAudit: '90-DAY PRICE AUDIT',
      webLowest: 'Web Lowest',
      saveToBag: 'Save to Bag',
      inVaultBag: 'In Vault Bag',
      grabDeal: 'Grab Deal on Amazon',
    },
    cart: {
      title: 'Vault Bag',
      subtitle: 'Locked Price Drops for Checkout',
    },
  },
  hi: {
    topBannerMessage: 'लाइव प्राइस ड्रॉप्स और सबसे कम कीमत खोजें — पूरे भारत में किसी भी प्रोडक्ट को ट्रैक करें',
    tagline: 'रियल-टाइम डील इंटेलिजेंस प्लेटफॉर्म',
    searchPlaceholder: 'डील्स, ब्रांड्स, लैपटॉप खोजें...',
    clear: 'साफ़ करें',
    scan: 'स्कैन',
    scanning: 'स्कैनिंग...',
    globalPrice: 'ग्लोबल प्राइस',
    wishlist: 'विशलिस्ट',
    bag: 'बैग',
    backToDeals: 'लाइव डील्स पर वापस जाएं',
    intents: {
      all: 'सभी डील्स',
      'under-2999': '₹2,999 से कम',
      'under-999': '₹999 से कम',
      lightning: 'लाइटनिंग डील्स',
      verified: 'वेरिफाइड ब्रांड्स',
      loot: 'प्राइस ग्लिच (80%+)',
      bank: 'कार्ड ऑफर्स',
    },
    categories: {
      ALL: 'सभी डील्स',
      MOBILES: 'मोबाइल और एक्सेसरीज',
      LAPTOPS_COMPUTERS: 'लैपटॉप और कंप्यूटर',
      TVS_APPLIANCES: 'टीवी और उपकरण',
      AUDIO_HEADPHONES: 'ऑडियो और हेडफोन',
      SMART_HOME_WATCHES: 'स्मार्टवॉच',
      ELECTRONICS: 'टेक और गैजेट्स',
      LUGGAGE_BAGS: 'लगेज और बैकपैक',
      HOME_KITCHEN: 'होम और किचन',
      HOME_IMPROVEMENT: 'टूल्स और हार्डवेयर',
      FASHION: 'फैशन और स्नीकर्स',
      BEAUTY_GROOMING: 'ब्यूटी और ग्रूमिंग',
      GROCERY: 'ग्रॉसरी और फूड',
      SPORTS_FITNESS: 'फिटनेस और जिम',
      TOYS_GAMES: 'खिलौने और गेम्स',
      AUTOMOTIVE: 'ऑटो और राइडिंग',
      BOOKS: 'बेस्टसेलर किताबें',
    },
    metrics: {
      allDrops: 'सभी डील्स',
      allDropsSub: 'डेटाबेस में लाइव सक्रिय',
      verified: 'वेरिफाइड',
      verifiedSub: 'टॉप ब्रांड प्रमाणित',
      coupons: 'कूपन',
      glitches: 'ग्लिच',
    },
    tracker: {
      headerLabel: 'ग्लोबल प्राइस ट्रैकर',
      badge: 'क्रॉस-स्टोर प्राइस इंटेलिजेंस',
      heroTitle: 'इंटरनेट पर सबसे कम कीमत खोजें और प्राइस हिस्ट्री ट्रैक करें',
      heroSubtitle:
        'कोई भी प्रोडक्ट नाम, Amazon ASIN या स्टोर URL पेस्ट करें — चाहे वह BumperDeals में हो या न हो। हम लाइव स्टोर्स स्कैन करके सबसे सस्ता ऑफर और प्राइस हिस्ट्री दिखाते हैं।',
      searchPlaceholder: 'कोई भी प्रोडक्ट, ASIN, या Amazon / Flipkart URL खोजें...',
      targetPlaceholder: 'टारगेट अलर्ट ₹ (वैकल्पिक)',
      findLowest: 'सबसे कम कीमत खोजें',
      scanningStores: 'स्टोर्स स्कैन हो रहे हैं...',
      tryLabel: 'उदाहरण:',
      reset: 'रीसेट',
      lowestOnWeb: 'वेब पर सबसे कम कीमत',
      trackHistory: 'हिस्ट्री ट्रैक करें',
      addingToTracker: 'ट्रैकर में जुड़ रहा है...',
      trackingActive: 'ट्रैकिंग सक्रिय',
      buyLowest: 'सबसे सस्ता खरीदें',
      storeComparison: 'स्टोर प्राइस तुलना',
      offersLabel: 'ऑफर्स',
      visit: 'खोलें',
      lowestTag: 'सबसे कम',
      recommendedSimilar: 'मिलते-जुलते प्रोडक्ट सुझाव',
      compareWeb: 'वेब तुलना करें',
      hide: 'छुपाएं',
      show: 'दिखाएं',
      trackedTitle: 'ट्रैक किए गए प्रोडक्ट्स और प्राइस हिस्ट्री',
      trackedSubtitle: '1M / 3M / 6M प्राइस विश्लेषण, बैंक ऑफर कीमत और खरीदने का सही समय।',
      refreshAll: 'सभी कीमतें रिफ्रेश करें',
      refreshingAll: 'रिफ्रेश हो रहा है...',
      resetAll: 'सब रीसेट करें',
      highest: 'अधिकतम',
      average: 'औसत',
      lowest: 'न्यूनतम',
      effectivePriceTitle: 'ऑफर्स के साथ प्रभावी कीमत',
      shouldYouBuyNow: 'क्या आपको इसे अभी खरीदना चाहिए?',
      setAlertTitle: 'प्राइस ड्रॉप अलर्ट सेट करें',
      setAlertDesc: 'अभी नहीं खरीदना चाहते? अपनी टारगेट कीमत सेट करें ताकि कीमत गिरने पर पता चले।',
      setBtn: 'सेट करें',
      noTrackedTitle: 'अभी कोई प्रोडक्ट ट्रैक नहीं है',
      noTrackedDesc:
        'वेब पर सबसे कम कीमत खोजने के लिए ऊपर कोई प्रोडक्ट सर्च करें और फिर "हिस्ट्री ट्रैक करें" दबाएं।',
    },
    wishlistPage: {
      headerLabel: 'विशलिस्ट प्राइस ट्रैकर',
      title: 'कस्टम प्राइस ड्रॉप विशलिस्ट',
      subtitle: 'कीमत ट्रैक करने के लिए कोई भी Amazon प्रोडक्ट लिंक या ASIN पेस्ट करें',
      inputPlaceholder: 'Amazon URL या ASIN (जैसे B08N5WRWNW या https://amazon.in/dp/...)',
      targetPlaceholder: 'टारगेट कीमत (₹)',
      trackItem: 'प्रोडक्ट ट्रैक करें',
      tracking: 'ट्रैक हो रहा है...',
      trackedSuffix: 'ट्रैक्ड',
    },
    modal: {
      priceAudit: '90-दिन प्राइस ऑडिट',
      webLowest: 'वेब पर सबसे कम',
      saveToBag: 'बैग में सेव करें',
      inVaultBag: 'बैग में है',
      grabDeal: 'Amazon पर डील लें',
    },
    cart: {
      title: 'वॉल्ट बैग',
      subtitle: 'चेकआउट के लिए लॉक की गई डील्स',
    },
  },
};

interface LanguageContextValue {
  language: AppLanguage;
  setLanguage: (lang: AppLanguage) => void;
  t: Translations;
}

const LanguageContext = createContext<LanguageContextValue>({
  language: 'en',
  setLanguage: () => {},
  t: DICTIONARY.en,
});

const STORAGE_KEY = 'dropvault-language';

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<AppLanguage>('en');

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'hi' || saved === 'en') {
        const timer = setTimeout(() => {
          setLanguageState(saved);
          document.documentElement.lang = saved;
        }, 0);
        return () => clearTimeout(timer);
      }
    } catch {
      // ignore localStorage access errors
    }
  }, []);

  const setLanguage = (lang: AppLanguage) => {
    setLanguageState(lang);
    try {
      localStorage.setItem(STORAGE_KEY, lang);
      document.documentElement.lang = lang;
    } catch {
      // ignore localStorage access errors
    }
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t: DICTIONARY[language] }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}

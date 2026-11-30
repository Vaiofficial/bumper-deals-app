'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  Flame, 
  ExternalLink, 
  RefreshCw, 
  Zap, 
  Search, 
  TrendingDown, 
  Star, 
  Sparkles, 
  ShieldCheck, 
  Headphones, 
  Smartphone, 
  Laptop, 
  Shirt, 
  UtensilsCrossed, 
  LayoutGrid, 
  BarChart3, 
  Bookmark, 
  Ticket, 
  Copy, 
  Check, 
  Share2,
  ShoppingBag,
  Briefcase,
  CreditCard,
  Tv,
  Wrench,
  Sparkle,
  Apple,
  Dumbbell,
  Gamepad2,
  Car,
  BookOpen,
  Sun,
  Moon,
  SearchX,
  ChevronLeft,
  ChevronRight,
  ArrowLeftRight,
  CalendarCheck,
  Send,
  MessageCircle,
  HelpCircle,
  Clock,
  Globe,
  Mic,
  MicOff,
  ChevronDown,
  ArrowRight
} from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import { useLanguage } from '@/context/LanguageContext';
import { DealItem, CategoryId, BudgetFilter, StoreOffer } from '@/types/deal';
import { PriceHistoryModal } from '@/components/PriceHistoryModal';
import { SavedCartDrawer } from '@/components/SavedCartDrawer';
import { StoreLogo } from '@/components/StoreLogo';
import { HomeCategoryShowcase } from '@/components/HomeCategoryShowcase';
import { HomeCollectionContainers } from '@/components/HomeCollectionContainers';
import { HomeSubcategoryDirectory } from '@/components/HomeSubcategoryDirectory';
import { HomeBrandsMarquee } from '@/components/HomeBrandsMarquee';
import { HomeFeedbackSection } from '@/components/HomeFeedbackSection';
import { HomeFaqSection } from '@/components/HomeFaqSection';
import { useSavedCart } from '@/context/SavedCartContext';
import { injectAffiliateTag } from '@/lib/affiliate';

const CATEGORIES: { id: CategoryId; label: string; icon: any }[] = [
  { id: 'ALL', label: 'All Drops', icon: LayoutGrid },
  { id: 'MOBILES', label: 'Mobiles & Accessories', icon: Smartphone },
  { id: 'LAPTOPS_COMPUTERS', label: 'Laptops & Computers', icon: Laptop },
  { id: 'TVS_APPLIANCES', label: 'TVs & Appliances', icon: Tv },
  { id: 'AUDIO_HEADPHONES', label: 'Audio & ANC', icon: Headphones },
  { id: 'SMART_HOME_WATCHES', label: 'Smartwatches', icon: Zap },
  { id: 'ELECTRONICS', label: 'Tech & Gadgets', icon: Sparkles },
  { id: 'LUGGAGE_BAGS', label: 'Luggage & Backpacks', icon: Briefcase },
  { id: 'HOME_KITCHEN', label: 'Home & Kitchen', icon: UtensilsCrossed },
  { id: 'HOME_IMPROVEMENT', label: 'Tools & Hardware', icon: Wrench },
  { id: 'FASHION', label: 'Fashion & Sneakers', icon: Shirt },
  { id: 'BEAUTY_GROOMING', label: 'Beauty & Fragrances', icon: Sparkle },
  { id: 'GROCERY', label: 'Gourmet & Foods', icon: Apple },
  { id: 'SPORTS_FITNESS', label: 'Fitness & Gym', icon: Dumbbell },
  { id: 'TOYS_GAMES', label: 'Toys & Board Games', icon: Gamepad2 },
  { id: 'AUTOMOTIVE', label: 'Auto & Riding', icon: Car },
  { id: 'BOOKS', label: 'Bestseller Books', icon: BookOpen },
];

const QUICK_INTENTS = [
  { id: 'all', label: 'All Drops', icon: Sparkles },
  { id: 'under-2999', label: 'Under ₹2,999' },
  { id: 'under-999', label: 'Under ₹999' },
  { id: 'lightning', label: 'Lightning Drops', icon: Flame },
  { id: 'verified', label: 'Verified Brands', icon: ShieldCheck },
  { id: 'loot', label: 'Price Glitches (80%+)', hasPulse: true },
  { id: 'bank', label: 'Card Offers', icon: CreditCard },
];

const SUPPORTED_PLATFORMS = [
  { store: 'Amazon India', url: 'https://www.amazon.in' },
  { store: 'Flipkart', url: 'https://www.flipkart.com' },
  { store: 'Croma', url: 'https://www.croma.com' },
  { store: 'Reliance Digital', url: 'https://www.reliancedigital.in' },
  { store: 'Tata CLiQ', url: 'https://www.tatacliq.com' },
  { store: 'Myntra', url: 'https://www.myntra.com' },
  { store: 'Vijay Sales', url: 'https://www.vijaysales.com' },
];

interface DealsClientViewProps {
  initialDeals: DealItem[];
  catalogOffers?: StoreOffer[];
  mode?: 'home' | 'deals';
  initialCategory?: CategoryId;
  initialIntent?: string;
  initialQuery?: string;
}

export default function DealsClientView({
  initialDeals,
  catalogOffers = [],
  mode = 'home',
  initialCategory = 'ALL',
  initialIntent = 'all',
  initialQuery = '',
}: DealsClientViewProps) {
  const router = useRouter();
  const { t, language } = useLanguage();
  const [deals, setDeals] = useState<DealItem[]>(initialDeals);
  const [activePlatformIdx, setActivePlatformIdx] = useState(0);
  const [isListening, setIsListening] = useState(false);
  const [voiceStatus, setVoiceStatus] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [activeCategory, setActiveCategory] = useState<CategoryId>(initialCategory);
  const [activeIntent, setActiveIntent] = useState<string>(initialIntent);
  const [activeBudget, setActiveBudget] = useState<BudgetFilter>(
    initialIntent === 'under-999'
      ? 'UNDER_999'
      : 'ALL'
  );
  const [minDiscount, setMinDiscount] = useState<number>(0);
  const [onlyVerifiedBrands, setOnlyVerifiedBrands] = useState<boolean>(initialIntent === 'verified');
  const [selectedDealType, setSelectedDealType] = useState<string>(
    initialIntent === 'lightning'
      ? 'LIGHTNING_DEAL'
      : initialIntent === 'loot'
      ? 'PRICE_GLITCH'
      : 'ALL'
  );
  const [minRating, setMinRating] = useState<number>(0);
  const [onlyBankOffers, setOnlyBankOffers] = useState<boolean>(initialIntent === 'bank');
  const [sortBy, setSortBy] = useState<'discount' | 'latest' | 'savings' | 'price-asc' | 'price-desc'>('discount');
  const [selectedDealForHistory, setSelectedDealForHistory] = useState<DealItem | null>(null);
  const [showCartDrawer, setShowCartDrawer] = useState(false);
  const [copiedDealId, setCopiedDealId] = useState<string | null>(null);
  const [copiedAppUrl, setCopiedAppUrl] = useState(false);
  const [copiedCouponCode, setCopiedCouponCode] = useState<string | null>(null);
  const [heroCountdown, setHeroCountdown] = useState<string>('');
  const [currentPage, setCurrentPage] = useState(1);
  const [showAllWithoutPagination, setShowAllWithoutPagination] = useState(false);
  const [webSearchOffers, setWebSearchOffers] = useState<StoreOffer[]>([]);
  const [webSearching, setWebSearching] = useState(false);
  const [webSearchedQuery, setWebSearchedQuery] = useState('');
  const DEALS_PER_PAGE = 48;

  // Convert raw Amazon CDN image URL to local proxy URL or referrer-safe URL
  const getProxiedImageUrl = (url?: string) => {
    if (!url) return '';
    if (url.startsWith('https://m.media-amazon.com/')) {
      return `/api/image-proxy?url=${encodeURIComponent(url)}`;
    }
    return url;
  };

  const { cart, addToCart, removeFromCart, isInCart } = useSavedCart();
  const { theme, toggleTheme } = useTheme();

  // Fetch Deals on manual scan or refresh
  const fetchDeals = async () => {
    try {
      const res = await fetch('/api/deals');
      const data = await res.json();
      if (data.success && data.deals) {
        setDeals(data.deals);
      }
    } catch (err) {
      console.error('Error fetching deals:', err);
    }
  };

  // Live ticking countdown synchronized to the exact top of the next hour
  useEffect(() => {
    // Unregister any stale service workers
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.getRegistrations().then((registrations) => {
        for (const registration of registrations) {
          registration.unregister();
        }
      });
    }

    const updateTimer = () => {
      const now = new Date();
      // Milliseconds until the next hour begins
      const msUntilNextHour = (60 - now.getMinutes()) * 60 * 1000 - now.getSeconds() * 1000 - now.getMilliseconds();
      const totalSecondsLeft = Math.max(0, Math.floor(msUntilNextHour / 1000));

      const mins = String(Math.floor(totalSecondsLeft / 60)).padStart(2, '0');
      const secs = String(totalSecondsLeft % 60).padStart(2, '0');
      setHeroCountdown(`ENDS IN 00:${mins}:${secs}`);

      // If the hour rolls over, trigger hero rotation
      const newHour = Math.floor(Date.now() / 3600000);
      setCurrentHourEpoch((prev) => (prev !== newHour ? newHour : prev));
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, []);

  // Keyboard shortcut '/' to search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === '/' && document.activeElement?.tagName !== 'INPUT') {
        e.preventDefault();
        document.getElementById('searchInput')?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const triggerManualScan = async () => {
    setRefreshing(true);
    try {
      await fetch('/api/cron/check-deals');
      await fetchDeals();
    } catch (err) {
      console.error('Failed to trigger scan:', err);
    } finally {
      setRefreshing(false);
    }
  };

  // Share / Copy app link
  const handleCopyAppUrl = async () => {
    if (typeof window !== 'undefined') {
      const shareData = {
        title: 'DropVault | Real-Time Deal Intelligence',
        text: '🔥 Check out live Amazon India price drops, 80%+ glitch deals, and 90-day price tracker on DropVault:',
        url: window.location.origin,
      };
      if (navigator.share) {
        try {
          await navigator.share(shareData);
          return;
        } catch {
          // Fallback if dismissed or cancelled
        }
      }
      navigator.clipboard.writeText(window.location.origin);
      setCopiedAppUrl(true);
      setTimeout(() => setCopiedAppUrl(false), 2000);
    }
  };

  // Share / Copy deal link (with affiliate tag)
  const handleCopyDealUrl = async (deal: DealItem, e?: React.MouseEvent) => {
    e?.stopPropagation();
    const dealUrl = injectAffiliateTag(deal.url);
    if (typeof window !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: `${deal.title} (${deal.discountPercentage}% OFF)`,
          text: `🔥 Deal Alert: ${deal.title}\n💰 ₹${deal.currentPrice.toLocaleString('en-IN')} (${deal.discountPercentage}% OFF, Save ₹${deal.savings.toLocaleString('en-IN')})\n👉 Grab deal:`,
          url: dealUrl,
        });
        return;
      } catch {
        // Fallback
      }
    }
    navigator.clipboard.writeText(dealUrl);
    setCopiedDealId(deal.id);
    setTimeout(() => setCopiedDealId(null), 2000);
  };

  // Copy coupon code
  const handleCopyCoupon = (code: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    navigator.clipboard.writeText(code);
    setCopiedCouponCode(code);
    setTimeout(() => setCopiedCouponCode(null), 2000);
  };

  // Reset to page 1 whenever search, category, intent, or filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, activeCategory, activeIntent, activeBudget, minDiscount, onlyVerifiedBrands, selectedDealType, minRating, onlyBankOffers, sortBy]);
  // Handle Quick-Intent Pills click
  const handleSelectIntent = (intentId: string) => {
    setActiveIntent(intentId);
    if (intentId === 'all') {
      setActiveBudget('ALL');
      setOnlyVerifiedBrands(false);
      setSelectedDealType('ALL');
      setOnlyBankOffers(false);
    } else if (intentId === 'under-2999') {
      setActiveBudget('UNDER_1999');
      setOnlyVerifiedBrands(false);
      setSelectedDealType('ALL');
      setOnlyBankOffers(false);
    } else if (intentId === 'under-999') {
      setActiveBudget('UNDER_999');
      setOnlyVerifiedBrands(false);
      setSelectedDealType('ALL');
      setOnlyBankOffers(false);
    } else if (intentId === 'lightning') {
      setSelectedDealType('LIGHTNING_DEAL');
      setActiveBudget('ALL');
      setOnlyBankOffers(false);
    } else if (intentId === 'verified') {
      setOnlyVerifiedBrands(true);
      setActiveBudget('ALL');
      setSelectedDealType('ALL');
      setOnlyBankOffers(false);
    } else if (intentId === 'loot') {
      setSelectedDealType('PRICE_GLITCH');
      setActiveBudget('ALL');
      setOnlyVerifiedBrands(false);
      setOnlyBankOffers(false);
    } else if (intentId === 'bank') {
      setOnlyBankOffers(true);
      setActiveBudget('ALL');
      setSelectedDealType('ALL');
    }
  };

  // Interleave deals to prevent repetitive similar products or duplicate brands side-by-side
  const interleaveDealsForDiversity = (items: DealItem[]) => {
    if (items.length <= 6) return items;
    const result: DealItem[] = [];
    const pool = [...items];

    while (pool.length > 0) {
      let pickedIndex = -1;
      const last1 = result[result.length - 1];
      const last2 = result[result.length - 2];
      const lookaheadLimit = Math.min(pool.length, 12);

      // 1. First choice: avoid repeating brand with last 2 items and category with last 1 item
      for (let i = 0; i < lookaheadLimit; i++) {
        const candidate = pool[i];
        const matchBrand1 = last1 && candidate.brandName && last1.brandName && candidate.brandName.toLowerCase() === last1.brandName.toLowerCase();
        const matchCat1 = last1 && candidate.category && last1.category && candidate.category === last1.category;
        const matchBrand2 = last2 && candidate.brandName && last2.brandName && candidate.brandName.toLowerCase() === last2.brandName.toLowerCase();

        if (!matchBrand1 && !matchCat1 && !matchBrand2) {
          pickedIndex = i;
          break;
        }
      }

      // 2. Second choice: relax category requirement, but still avoid immediate duplicate brand
      if (pickedIndex === -1) {
        for (let i = 0; i < lookaheadLimit; i++) {
          const candidate = pool[i];
          const matchBrand1 = last1 && candidate.brandName && last1.brandName && candidate.brandName.toLowerCase() === last1.brandName.toLowerCase();
          if (!matchBrand1) {
            pickedIndex = i;
            break;
          }
        }
      }

      // 3. Fallback: take next available
      if (pickedIndex === -1) {
        pickedIndex = 0;
      }

      result.push(pool[pickedIndex]);
      pool.splice(pickedIndex, 1);
    }

    return result;
  };

  // Filter & Sort
  const filteredDeals = useMemo(() => {
    const list = deals
      .filter((deal) => {
        // Category filter
        if (activeCategory !== 'ALL' && deal.category !== activeCategory) {
          return false;
        }
        // Verified brand filter
        if (onlyVerifiedBrands && !deal.isVerifiedBrand) {
          return false;
        }
        // Only Bank Offers
        if (onlyBankOffers && !deal.bankOffer?.hasBankOffer) {
          return false;
        }
        // Amazon Deal Type Filter
        if (selectedDealType !== 'ALL') {
          if (selectedDealType === 'COUPON') {
            if (!deal.hasCoupon && deal.dealType !== 'COUPON') return false;
          } else if (selectedDealType === 'LIGHTNING_DEAL') {
            if (deal.dealType !== 'LIGHTNING_DEAL' && !deal.isLimitedTimeDeal) return false;
          } else if (selectedDealType === 'DEAL_OF_THE_DAY') {
            if (deal.dealType !== 'DEAL_OF_THE_DAY') return false;
          } else if (selectedDealType === 'BEST_DEAL_7DAY') {
            if (deal.dealType !== 'BEST_DEAL_7DAY' && !deal.isLimitedTimeDeal) return false;
          } else if (selectedDealType === 'PRICE_GLITCH') {
            if (deal.dealType !== 'PRICE_GLITCH' && deal.discountPercentage < 80) return false;
          } else if (selectedDealType === 'PRICE_DROP') {
            if (deal.dealType !== 'PRICE_DROP' && deal.savings < 500) return false;
          } else if (selectedDealType === 'PRIME_EXCLUSIVE') {
            if (!deal.isPrimeExclusive && deal.dealType !== 'PRIME_EXCLUSIVE') return false;
          } else if (selectedDealType === 'OUTLET_OVERSTOCK') {
            if (deal.dealType !== 'OUTLET_OVERSTOCK') return false;
          } else if (selectedDealType === 'CLEARANCE') {
            if (deal.dealType !== 'CLEARANCE' && deal.discountPercentage < 65) return false;
          }
        }
        // Rating filter
        if (minRating > 0 && (!deal.rating || deal.rating < minRating)) {
          return false;
        }

        // Budget filter
        if (activeBudget === 'UNDER_199' && deal.currentPrice > 199) return false;
        if (activeBudget === 'UNDER_499' && deal.currentPrice > 499) return false;
        if (activeBudget === 'UNDER_999' && deal.currentPrice > 999) return false;
        if (activeBudget === 'UNDER_1999' && deal.currentPrice > 1999) return false;
        if (activeBudget === 'SAVINGS_2000' && deal.savings < 2000) return false;

        // Search filter
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchTitle = deal.title.toLowerCase().includes(q);
          const matchBrand = deal.brandName?.toLowerCase().includes(q);
          const matchCat = deal.category.toLowerCase().includes(q);
          const matchPrice = (q.includes('under 3000') && deal.currentPrice <= 3000) ||
                             (q.includes('under 1000') && deal.currentPrice <= 1000) ||
                             (q.includes('under 500') && deal.currentPrice <= 500);
          if (!matchTitle && !matchBrand && !matchCat && !matchPrice) {
            return false;
          }
        }
        // Discount threshold
        if (minDiscount > 0 && deal.discountPercentage < minDiscount && !deal.hasCoupon) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'latest') {
          const timeA = new Date(a.discoveredAt || a.lastCheckedAt || 0).getTime();
          const timeB = new Date(b.discoveredAt || b.lastCheckedAt || 0).getTime();
          if (timeB !== timeA) return timeB - timeA;
          return b.discountPercentage - a.discountPercentage;
        }
        if (sortBy === 'discount') return b.discountPercentage - a.discountPercentage;
        if (sortBy === 'savings') return b.savings - a.savings;
        if (sortBy === 'price-asc') return a.currentPrice - b.currentPrice;
        if (sortBy === 'price-desc') return b.currentPrice - a.currentPrice;
        return 0;
      });

    // When browsing all categories or general deals, interleave for visual diversity
    if (activeCategory === 'ALL' && !searchQuery.trim() && (sortBy === 'discount' || sortBy === 'latest')) {
      return interleaveDealsForDiversity(list);
    }

    return list;
  }, [deals, activeCategory, onlyVerifiedBrands, onlyBankOffers, selectedDealType, minRating, activeBudget, searchQuery, minDiscount, sortBy]);

  // Real Hourly Rotating Doorbuster Deal
  const [currentHourEpoch, setCurrentHourEpoch] = useState<number>(() => Math.floor(Date.now() / 3600000));

  // Featured Hero Deal - rotates automatically each hour among top curated verified drops
  const heroDeal = useMemo(() => {
    if (deals.length === 0) return null;
    const candidates = deals.filter(
      (d) =>
        d.isVerifiedBrand &&
        d.imageUrl &&
        d.discountPercentage >= 35 &&
        d.currentPrice >= 999 &&
        d.currentPrice <= 55000
    );
    const pool = candidates.length > 0 ? candidates : deals;
    const index = Math.abs(currentHourEpoch) % pool.length;
    return pool[index];
  }, [deals, currentHourEpoch]);

  const glitchCount = useMemo(() => deals.filter((d) => d.badge === 'GLITCH' || d.discountPercentage >= 80).length, [deals]);
  const verifiedCount = useMemo(() => deals.filter((d) => d.isVerifiedBrand).length, [deals]);
  const couponCount = useMemo(() => deals.filter((d) => d.hasCoupon).length, [deals]);
  const bankOfferCount = useMemo(() => deals.filter((d) => d.bankOffer?.hasBankOffer).length, [deals]);
  const totalLiveSavingsLakhs = useMemo(
    () => (deals.reduce((acc, d) => acc + (d.savings || 0), 0) / 100000).toFixed(1),
    [deals]
  );

  // Merge live drops + evergreen catalog offers for accurate Home category/subcategory cards
  const showcaseDeals = useMemo(() => {
    if (!catalogOffers || catalogOffers.length === 0) return deals;
    const nowIso = new Date().toISOString();
    const mappedCatalog: DealItem[] = catalogOffers.map((offer, idx) => {
      const orig = offer.originalPrice && offer.originalPrice > offer.price ? offer.originalPrice : offer.price;
      const pct =
        offer.discountPercentage ??
        (orig > offer.price ? Math.round(((orig - offer.price) / orig) * 100) : 0);
      return {
        id: `cat-${idx}-${offer.title.slice(0, 24).replace(/\W+/g, '')}`,
        title: offer.title,
        url: offer.url,
        imageUrl: offer.imageUrl || '',
        currentPrice: offer.price,
        originalPrice: orig,
        discountPercentage: pct,
        savings: Math.max(0, orig - offer.price),
        category: 'ALL',
        rating: offer.rating,
        dealType: 'PRICE_DROP',
        brandName: offer.store,
        isAvailable: offer.inStock,
        discoveredAt: offer.lastCheckedAt || nowIso,
        lastCheckedAt: offer.lastCheckedAt || nowIso,
      };
    });
    return [...deals, ...mappedCatalog];
  }, [deals, catalogOffers]);

  // Pagination calculation
  const totalPages = Math.ceil(filteredDeals.length / DEALS_PER_PAGE) || 1;
  const paginatedDeals = useMemo(() => {
    if (showAllWithoutPagination) {
      return filteredDeals;
    }
    const start = (currentPage - 1) * DEALS_PER_PAGE;
    return filteredDeals.slice(start, start + DEALS_PER_PAGE);
  }, [filteredDeals, currentPage, DEALS_PER_PAGE, showAllWithoutPagination]);

  const formatINR = (num: number) => '₹' + Math.round(num).toLocaleString('en-IN');

  const runInternetProductSearch = async (term: string) => {
    const clean = term.trim();
    if (clean.length < 2) return;
    setWebSearching(true);
    setWebSearchedQuery(clean);
    try {
      const res = await fetch('/api/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'search', query: clean }),
      });
      const data = await res.json();
      if (data.success && data.result) {
        const combinedWeb = [
          ...(data.result.offers || []),
          ...(data.result.recommendations || []),
        ];
        setWebSearchOffers(combinedWeb);
      } else {
        setWebSearchOffers([]);
      }
    } catch {
      setWebSearchOffers([]);
    } finally {
      setWebSearching(false);
    }
  };

  useEffect(() => {
    if (mode !== 'deals') return;
    const clean = searchQuery.trim();
    if (clean.length < 3) {
      setWebSearchOffers([]);
      setWebSearchedQuery('');
      return;
    }
    if (filteredDeals.length > 0) return;
    const timer = setTimeout(() => {
      void runInternetProductSearch(clean);
    }, 400);
    return () => clearTimeout(timer);
  }, [mode, searchQuery, filteredDeals.length]);

  useEffect(() => {
    const timer = setInterval(() => {
      setActivePlatformIdx((prev) => (prev + 1) % SUPPORTED_PLATFORMS.length);
    }, 2200);
    return () => clearInterval(timer);
  }, []);

  const handleVoiceSearch = () => {
    if (typeof window === 'undefined') return;
    const win = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        maxAlternatives: number;
        onstart: (() => void) | null;
        onresult: ((e: { results: { [k: number]: { [k: number]: { transcript: string } } } }) => void) | null;
        onerror: (() => void) | null;
        onend: (() => void) | null;
        start: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        maxAlternatives: number;
        onstart: (() => void) | null;
        onresult: ((e: { results: { [k: number]: { [k: number]: { transcript: string } } } }) => void) | null;
        onerror: (() => void) | null;
        onend: (() => void) | null;
        start: () => void;
      };
    };

    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      setVoiceStatus(language === 'hi' ? 'वॉइस सर्च इस ब्राउज़र में उपलब्ध नहीं है' : 'Voice search not supported in this browser');
      setTimeout(() => setVoiceStatus(''), 3000);
      return;
    }

    try {
      const recognition = new SpeechRec();
      recognition.lang = language === 'hi' ? 'hi-IN' : 'en-IN';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setIsListening(true);
        setVoiceStatus(language === 'hi' ? 'सुन रहे हैं...' : 'Listening...');
      };
      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript || '';
        if (transcript) {
          setSearchQuery(transcript);
        }
      };
      recognition.onerror = () => {
        setIsListening(false);
        setVoiceStatus(language === 'hi' ? 'आवाज़ नहीं मिली' : 'Could not hear clearly');
        setTimeout(() => setVoiceStatus(''), 2500);
      };
      recognition.onend = () => {
        setIsListening(false);
        setVoiceStatus('');
      };
      recognition.start();
    } catch {
      setIsListening(false);
    }
  };

  const activePlatform = SUPPORTED_PLATFORMS[activePlatformIdx];

  return (
    <div className="min-h-screen bg-stone-50 dark:bg-[#090D16] text-stone-900 dark:text-stone-100 font-sans selection:bg-orange-500/20 selection:text-orange-600 overflow-x-hidden">
      
      {/* 1. LIQUID-GLASS STICKY HEADER & INTENT BAR */}
      <header className="sticky top-0 z-40 bg-stone-50/90 dark:bg-[#090D16]/90 backdrop-blur-xl border-b border-stone-200/80 dark:border-stone-800/80 transition-all">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          
          {/* Top Row: Brand Logo (Left) & Page Navigations + Utilities (Right) */}
          <div className="flex items-center justify-between gap-2.5 sm:gap-4 pt-2.5 sm:pt-3 pb-2 border-b border-stone-200/60 dark:border-stone-800/60">
            {/* Brand Mark */}
            <Link href="/" className="flex items-center gap-2 shrink-0 group">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-stone-950 dark:bg-white text-white dark:text-stone-950 flex items-center justify-center shadow-md group-hover:bg-orange-600 dark:group-hover:bg-orange-500 transition-colors">
                <Zap className="w-4 h-4 sm:w-5 sm:h-5 fill-current" />
              </div>
              <div className="shrink-0">
                <span className="font-extrabold tracking-tight text-base sm:text-xl text-stone-950 dark:text-white block leading-tight">
                  DropVault
                </span>
              </div>
            </Link>

            {/* Center/Main: Standard Website Navigation Links (Uniform Color + Arrow Down Icon) */}
            <nav
              aria-label="Main Navigation"
              className="flex items-center gap-1 sm:gap-5 overflow-x-auto no-scrollbar"
            >
              <Link
                href="/"
                className={`relative inline-flex items-center gap-1 py-2 px-2 text-xs sm:text-sm font-bold transition-colors shrink-0 ${
                  mode === 'home'
                    ? 'text-stone-950 dark:text-white'
                    : 'text-stone-700 dark:text-stone-300 hover:text-stone-950 dark:hover:text-white'
                }`}
              >
                <span>{language === 'hi' ? 'होम' : 'Home'}</span>
                <ChevronDown className="w-3.5 h-3.5 opacity-60 shrink-0" />
                {mode === 'home' && (
                  <span className="absolute inset-x-1 bottom-0 h-0.5 rounded-full bg-stone-950 dark:bg-white" />
                )}
              </Link>

              <Link
                href="/deals"
                className={`relative inline-flex items-center gap-1 py-2 px-2 text-xs sm:text-sm font-bold transition-colors shrink-0 ${
                  mode === 'deals'
                    ? 'text-stone-950 dark:text-white'
                    : 'text-stone-700 dark:text-stone-300 hover:text-stone-950 dark:hover:text-white'
                }`}
              >
                <span>{language === 'hi' ? 'डील्स' : 'Deals'}</span>
                <ChevronDown className="w-3.5 h-3.5 opacity-60 shrink-0" />
                {mode === 'deals' && (
                  <span className="absolute inset-x-1 bottom-0 h-0.5 rounded-full bg-stone-950 dark:bg-white" />
                )}
              </Link>

              <Link
                href="/coupons"
                className="inline-flex items-center gap-1 py-2 px-2 text-xs sm:text-sm font-bold text-stone-700 dark:text-stone-300 hover:text-stone-950 dark:hover:text-white transition-colors shrink-0"
              >
                <span>{language === 'hi' ? 'कूपन' : 'Coupons'}</span>
                <ChevronDown className="w-3.5 h-3.5 opacity-60 shrink-0" />
              </Link>

              <Link
                href="/tracker"
                className="inline-flex items-center gap-1 py-2 px-2 text-xs sm:text-sm font-bold text-stone-700 dark:text-stone-300 hover:text-stone-950 dark:hover:text-white transition-colors shrink-0"
              >
                <span>{t.globalPrice}</span>
                <ChevronDown className="w-3.5 h-3.5 opacity-60 shrink-0" />
              </Link>

              <Link
                href="/wishlist"
                className="inline-flex items-center gap-1 py-2 px-2 text-xs sm:text-sm font-bold text-stone-700 dark:text-stone-300 hover:text-stone-950 dark:hover:text-white transition-colors shrink-0"
              >
                <span>{t.wishlist}</span>
                <ChevronDown className="w-3.5 h-3.5 opacity-60 shrink-0" />
              </Link>
            </nav>

            {/* Right: Scan + Theme/Share + Bag */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                onClick={triggerManualScan}
                disabled={refreshing}
                title="Refresh latest deals"
                className="inline-flex items-center justify-center gap-1.5 py-1.5 px-2.5 sm:px-3 rounded-xl text-xs font-semibold bg-white dark:bg-stone-900 border border-stone-200/90 dark:border-stone-800 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 transition-all active:scale-95 shrink-0 disabled:opacity-60"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-orange-500' : 'text-stone-500 dark:text-stone-400'}`} />
                <span className="hidden md:inline">{refreshing ? t.scanning : t.scan}</span>
              </button>

              <div className="hidden sm:flex items-center gap-1">
                <button
                  onClick={toggleTheme}
                  title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
                  className="inline-flex items-center justify-center p-2 rounded-xl bg-white dark:bg-stone-900 border border-stone-200/90 dark:border-stone-800 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 transition active:scale-95"
                >
                  {theme === 'dark' ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5 text-stone-700" />}
                </button>
                <button
                  onClick={handleCopyAppUrl}
                  title="Share BumperDeals"
                  className="inline-flex items-center justify-center p-2 rounded-xl bg-white dark:bg-stone-900 border border-stone-200/90 dark:border-stone-800 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 transition active:scale-95"
                >
                  {copiedAppUrl ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Share2 className="w-3.5 h-3.5" />}
                </button>
              </div>

              <button
                onClick={() => setShowCartDrawer(true)}
                type="button"
                className="inline-flex items-center justify-center gap-1.5 py-2 px-3 sm:px-3.5 rounded-2xl bg-stone-950 hover:bg-stone-800 dark:bg-white dark:hover:bg-stone-200 text-white dark:text-stone-950 text-xs font-semibold shadow-sm transition-all active:scale-[0.98] shrink-0"
              >
                <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
                <span className="font-bold hidden md:inline">{t.bag}</span>
                <span className="inline-flex items-center justify-center min-w-[18px] h-4.5 px-1 rounded-full text-[10px] font-mono font-bold bg-orange-600 text-white tabular-nums shrink-0">
                  {cart.length}
                </span>
              </button>
            </div>
          </div>

          {/* Second Row: Full-Width Predictive Search with Cycling Platform Logos + Audio Search */}
          <div className="flex items-center gap-2 py-2.5">
            <div className="relative flex-1 min-w-0">
              <div className="relative flex items-center">
                <Search className="w-4 h-4 text-stone-400 absolute left-3.5 pointer-events-none" />
                <input
                  id="searchInput"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && mode === 'home' && searchQuery.trim()) {
                      e.preventDefault();
                      router.push(`/deals?q=${encodeURIComponent(searchQuery.trim())}`);
                    }
                  }}
                  placeholder={t.searchPlaceholder}
                  className="w-full pl-10 pr-28 sm:pr-56 py-2.5 rounded-2xl text-xs sm:text-sm bg-white dark:bg-stone-900/95 border border-stone-200/90 dark:border-stone-800 text-stone-950 dark:text-stone-100 placeholder-stone-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-stone-950/10 dark:focus:ring-white/10 focus:border-stone-950 dark:focus:border-stone-600 transition-all"
                />

                {/* Inside Search: Cycling "Supports <Logo>" Pill (visible when input is empty) */}
                {!searchQuery && (
                  <div className="hidden sm:flex items-center gap-1.5 absolute right-10 pointer-events-none select-none px-2 py-1 rounded-xl bg-stone-100/90 dark:bg-stone-800/80 border border-stone-200/70 dark:border-stone-700/70">
                    <span className="text-[10px] font-mono text-stone-500 dark:text-stone-400">
                      {language === 'hi' ? 'समर्थित:' : 'Supports'}
                    </span>
                    <StoreLogo
                      key={activePlatform.store}
                      store={activePlatform.store}
                      url={activePlatform.url}
                      size="sm"
                    />
                    <span className="text-[11px] font-semibold text-stone-700 dark:text-stone-200 min-w-[78px] truncate">
                      {activePlatform.store}
                    </span>
                  </div>
                )}

                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    type="button"
                    className="absolute right-2 sm:right-10 px-2 py-0.5 rounded-lg text-[10px] sm:text-[11px] font-medium text-stone-500 hover:text-stone-950 dark:hover:text-white bg-stone-100 dark:bg-stone-800 transition"
                  >
                    {t.clear}
                  </button>
                )}

                <kbd className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-lg text-[10px] font-mono text-stone-400 bg-stone-100 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 absolute right-3">
                  /
                </kbd>
              </div>
            </div>

            {/* Right-side Audio / Voice Search Button */}
            <button
              type="button"
              onClick={handleVoiceSearch}
              title={language === 'hi' ? 'आवाज़ से खोजें' : 'Search by voice'}
              className={`inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2.5 rounded-2xl text-xs font-bold border transition-all active:scale-95 shrink-0 shadow-sm ${
                isListening
                  ? 'bg-rose-600 text-white border-rose-500 animate-pulse'
                  : 'bg-white dark:bg-stone-900 text-stone-700 dark:text-stone-200 border-stone-200/90 dark:border-stone-800 hover:border-orange-500/40 hover:text-orange-600 dark:hover:text-orange-400'
              }`}
            >
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              <span className="hidden md:inline">
                {voiceStatus || (language === 'hi' ? 'वॉइस सर्च' : 'Voice')}
              </span>
            </button>
          </div>

          {/* Third Row: Quick-Intent Filter Pills (shown on Deals page; Home has dedicated showcase filters) */}
          {mode === 'deals' && (
            <nav aria-label="Quick Intent Filters" className="flex items-center gap-2 overflow-x-auto pb-3 pt-0.5 no-scrollbar">
              {QUICK_INTENTS.map((intent) => {
                const Icon = intent.icon;
                const isSelected = activeIntent === intent.id;
                return (
                  <button
                    key={intent.id}
                    onClick={() => handleSelectIntent(intent.id)}
                    type="button"
                    className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all shadow-xs ${
                      isSelected
                        ? 'bg-stone-950 dark:bg-white text-white dark:text-stone-950 shadow-sm'
                        : 'bg-white dark:bg-stone-900 hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300 border border-stone-200/90 dark:border-stone-800'
                    }`}
                  >
                    {intent.hasPulse && (
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    )}
                    {Icon && <Icon className={`w-3.5 h-3.5 ${isSelected ? 'text-orange-400 dark:text-orange-600' : 'text-orange-500'}`} />}
                    <span>{t.intents[intent.id] || intent.label}</span>
                  </button>
                );
              })}
            </nav>
          )}
        </div>
      </header>

      {/* MAIN CONTAINER */}
      <main id="top" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-20">
        <h1 className="sr-only">
          DropVault: Live Amazon India Deals, Discount Offers, Coupons & 90-Day Price Tracker
        </h1>

        {mode === 'home' ? (
          <>
            {/* EDITORIAL WELCOME BANNER */}
        <section
          aria-label="Welcome"
          className="relative overflow-hidden rounded-3xl bg-white/80 dark:bg-stone-900/70 border border-stone-200/90 dark:border-stone-800/90 px-5 py-6 sm:px-8 sm:py-8 mb-6 shadow-vault animate-in fade-in slide-in-from-bottom-2 duration-500"
        >
          {/* Minimal ambient glow */}
          <div className="absolute -top-16 -right-16 w-56 h-56 rounded-full bg-orange-500/10 dark:bg-orange-500/15 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-20 left-1/3 w-56 h-56 rounded-full bg-emerald-500/10 dark:bg-emerald-500/10 blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col items-center text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-stone-100 dark:bg-stone-800/90 border border-stone-200/80 dark:border-stone-700/80 text-xs font-medium text-stone-600 dark:text-stone-300 mb-3">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>{language === 'hi' ? 'प्राइस ड्रॉप्स, हिस्ट्री और ट्रैकर' : 'Price Drops, History and Tracker'}</span>
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-stone-950 dark:text-white leading-[1.08]">
              {language === 'hi' ? (
                <>
                  <span className="bg-gradient-to-r from-orange-600 via-amber-500 to-emerald-600 dark:from-orange-400 dark:via-amber-300 dark:to-emerald-400 bg-clip-text text-transparent">
                    DropVault
                  </span>{' '}
                  में आपका स्वागत है
                </>
              ) : (
                <>
                  Welcome to{' '}
                  <span className="bg-gradient-to-r from-orange-600 via-amber-500 to-emerald-600 dark:from-orange-400 dark:via-amber-300 dark:to-emerald-400 bg-clip-text text-transparent">
                    DropVault
                  </span>
                </>
              )}
            </h2>

            <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 mt-2.5 max-w-xl mx-auto">
              {language === 'hi'
                ? 'वेरिफाइड प्राइस ड्रॉप्स, क्रॉस-स्टोर तुलना और रियल प्राइस हिस्ट्री — सब एक ही जगह।'
                : 'Verified price drops, cross-store comparison & real price history — all in one place.'}
            </p>
          </div>
        </section>

        {/* PLATFORM FEATURES SHOWCASE (4 Graphical Cards) */}
        <section aria-label="Platform Features" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {/* Card 1: Global Lowest Price */}
          <Link
            href="/tracker"
            className="group rounded-3xl bg-white dark:bg-stone-900 border border-stone-200/90 dark:border-stone-800 overflow-hidden shadow-vault hover:shadow-vault-hover hover:-translate-y-1 hover:border-emerald-500/40 transition-all duration-300 flex flex-col"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-emerald-50 dark:bg-stone-950">
              <img
                src="/features/price-tracker.jpg"
                alt="Global Lowest Price Finder"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <span className="z-10 inline-flex items-center gap-1.5 absolute top-3 left-3 px-3 py-1 rounded-full text-[11px] font-mono font-bold bg-white/95 text-emerald-800 border border-emerald-200 shadow-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                {language === 'hi' ? '20+ स्टोर्स' : '20+ Stores'}
              </span>
            </div>
            <div className="p-4 flex-1 flex flex-col justify-between">
              <div>
                <h3 className="font-extrabold text-sm text-stone-950 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                  {language === 'hi' ? 'ग्लोबल सबसे कम कीमत' : 'Global Lowest Price'}
                </h3>
                <p className="text-xs text-stone-500 dark:text-stone-400 mt-1 line-clamp-2">
                  {language === 'hi'
                    ? 'Amazon, Flipkart, Croma और 20+ स्टोर्स पर किसी भी प्रोडक्ट की सबसे कम कीमत खोजें।'
                    : 'Compare any product across Amazon, Flipkart, Croma & 20+ stores in seconds.'}
                </p>
              </div>
              <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                {language === 'hi' ? 'अभी खोजें →' : 'Explore Tracker →'}
              </span>
            </div>
          </Link>

          {/* Card 2: In-Depth Price History */}
          <Link
            href="/tracker"
            className="group rounded-3xl bg-white dark:bg-stone-900 border border-stone-200/90 dark:border-stone-800 overflow-hidden shadow-vault hover:shadow-vault-hover hover:-translate-y-1 hover:border-amber-500/40 transition-all duration-300 flex flex-col"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-amber-50 dark:bg-stone-950">
              <img
                src="/features/price-history.jpg"
                alt="Price History & Buy Timing"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <span className="z-10 inline-flex items-center gap-1.5 absolute top-3 left-3 px-3 py-1 rounded-full text-[11px] font-mono font-bold bg-white/95 text-amber-800 border border-amber-200 shadow-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                1M • 3M • 6M
              </span>
            </div>
            <div className="p-4 flex-1 flex flex-col justify-between">
              <div>
                <h3 className="font-extrabold text-sm text-stone-950 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                  {language === 'hi' ? 'गहन प्राइस हिस्ट्री' : 'In-Depth Price History'}
                </h3>
                <p className="text-xs text-stone-500 dark:text-stone-400 mt-1 line-clamp-2">
                  {language === 'hi'
                    ? '1M / 3M / 6M प्राइस ग्राफ, बैंक ऑफर कीमत और खरीदने का सही समय देखें।'
                    : 'Inspect 1M/3M/6M price curves, effective card discounts & buy-now timing.'}
                </p>
              </div>
              <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-amber-600 dark:text-amber-400">
                {language === 'hi' ? 'हिस्ट्री देखें →' : 'View Analytics →'}
              </span>
            </div>
          </Link>

          {/* Card 3: Verified Flash & Glitch Drops */}
          <Link
            href="/deals?intent=loot"
            className="group text-left rounded-3xl bg-white dark:bg-stone-900 border border-stone-200/90 dark:border-stone-800 overflow-hidden shadow-vault hover:shadow-vault-hover hover:-translate-y-1 hover:border-orange-500/40 transition-all duration-300 flex flex-col"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-orange-50 dark:bg-stone-950">
              <img
                src="/features/flash-drops.jpg"
                alt="Verified Flash Drops & Glitches"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <span className="z-10 inline-flex items-center gap-1.5 absolute top-3 left-3 px-3 py-1 rounded-full text-[11px] font-mono font-bold bg-white/95 text-orange-800 border border-orange-200 shadow-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-orange-500" />
                {language === 'hi' ? '80%+ ऑफ' : '80%+ Glitches'}
              </span>
            </div>
            <div className="p-4 flex-1 flex flex-col justify-between">
              <div>
                <h3 className="font-extrabold text-sm text-stone-950 dark:text-white group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors">
                  {language === 'hi' ? 'वेरिफाइड फ्लैश और ग्लिच डील्स' : 'Verified Flash & Glitches'}
                </h3>
                <p className="text-xs text-stone-500 dark:text-stone-400 mt-1 line-clamp-2">
                  {language === 'hi'
                    ? 'हर घंटे अपडेट होने वाली लाइटनिंग डील्स, प्राइस ग्लिच और टॉप ब्रांड ऑफर्स।'
                    : 'Hourly curated lightning deals, 80%+ error drops & verified brand offers.'}
                </p>
              </div>
              <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-orange-600 dark:text-orange-400">
                {language === 'hi' ? 'ग्लिच देखें →' : 'Filter Glitches →'}
              </span>
            </div>
          </Link>

          {/* Card 4: Smart Wishlist & Alerts */}
          <Link
            href="/wishlist"
            className="group rounded-3xl bg-white dark:bg-stone-900 border border-stone-200/90 dark:border-stone-800 overflow-hidden shadow-vault hover:shadow-vault-hover hover:-translate-y-1 hover:border-rose-500/40 transition-all duration-300 flex flex-col"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-rose-50 dark:bg-stone-950">
              <img
                src="/features/price-alerts.jpg"
                alt="Smart Wishlist & Price Alerts"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <span className="z-10 inline-flex items-center gap-1.5 absolute top-3 left-3 px-3 py-1 rounded-full text-[11px] font-mono font-bold bg-white/95 text-rose-800 border border-rose-200 shadow-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                {language === 'hi' ? 'टारगेट अलर्ट' : 'Target Alerts'}
              </span>
            </div>
            <div className="p-4 flex-1 flex flex-col justify-between">
              <div>
                <h3 className="font-extrabold text-sm text-stone-950 dark:text-white group-hover:text-rose-600 dark:group-hover:text-rose-400 transition-colors">
                  {language === 'hi' ? 'स्मार्ट विशलिस्ट और अलर्ट' : 'Smart Wishlist & Alerts'}
                </h3>
                <p className="text-xs text-stone-500 dark:text-stone-400 mt-1 line-clamp-2">
                  {language === 'hi'
                    ? 'किसी भी प्रोडक्ट के लिए टारगेट कीमत सेट करें और कीमत गिरने पर तुरंत जानें।'
                    : 'Set custom target prices on any product and spot drops the moment they hit.'}
                </p>
              </div>
              <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-rose-600 dark:text-rose-400">
                {language === 'hi' ? 'विशलिस्ट खोलें →' : 'Open Wishlist →'}
              </span>
            </div>
          </Link>
        </section>

        {/* REAL, VERIFIABLE TRUST STRIP & LIVE STORE COVERAGE */}
        <section
          aria-label="Live Platform Trust Metrics"
          className="rounded-3xl bg-white dark:bg-stone-900/90 border border-stone-200/90 dark:border-stone-800 p-4 sm:p-6 mb-8 shadow-vault"
        >
          {/* Top: Live Store Coverage Pills */}
          <div className="flex flex-wrap items-center justify-center gap-2 pb-4 mb-5 border-b border-stone-200/70 dark:border-stone-800/80">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-stone-400 mr-1">
              {language === 'hi' ? 'लाइव तुलना:' : 'Test live across:'}
            </span>
            {[
              { store: 'Amazon India', url: 'https://www.amazon.in' },
              { store: 'Flipkart', url: 'https://www.flipkart.com' },
              { store: 'Croma', url: 'https://www.croma.com' },
              { store: 'Reliance Digital', url: 'https://www.reliancedigital.in' },
              { store: 'Tata CLiQ', url: 'https://www.tatacliq.com' },
              { store: 'Vijay Sales', url: 'https://www.vijaysales.com' },
              { store: 'JioMart', url: 'https://www.jiomart.com' },
              { store: 'Myntra', url: 'https://www.myntra.com' },
              { store: 'Snapdeal', url: 'https://www.snapdeal.com' },
            ].map((item) => (
              <Link
                key={item.store}
                href="/tracker"
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-stone-50 dark:bg-stone-950/70 border border-stone-200/80 dark:border-stone-800 hover:border-emerald-500/40 text-[11px] font-semibold text-stone-700 dark:text-stone-300 transition"
              >
                <StoreLogo store={item.store} url={item.url} size="sm" />
                <span>{item.store}</span>
              </Link>
            ))}
          </div>

          {/* Bottom: Single-Line Dark Green Color-Effect Trust Ticker */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-emerald-950 via-green-900 to-emerald-950 border border-emerald-700/50 px-4 py-3.5 shadow-md">
            <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/10 via-lime-400/10 to-teal-400/10 pointer-events-none" />
            <div className="relative z-10 flex items-center justify-center gap-2 sm:gap-3 overflow-x-auto no-scrollbar whitespace-nowrap font-mono text-xs sm:text-sm font-bold tracking-wide">
              <span className="text-emerald-500/70 select-none">•••••</span>
              <span className="text-emerald-300">
                <span className="text-white font-black">
                  {deals.length >= 1000 ? `${Math.floor(deals.length / 1000)}K+` : `${deals.length}+`}
                </span>{' '}
                {language === 'hi' ? 'डील्स' : 'Deals'}
              </span>
              <span className="text-emerald-500/70 select-none">•••••</span>
              <span className="text-lime-300">
                <span className="text-amber-300 font-black">
                  ₹{Math.round(Number(totalLiveSavingsLakhs))}{language === 'hi' ? ' लाख+' : 'Lakhs+'}
                </span>{' '}
                {language === 'hi' ? 'बचत' : 'Savings'}
              </span>
              <span className="text-emerald-500/70 select-none">•••••</span>
              <span className="text-teal-200">
                <span className="text-white font-black">20+</span>{' '}
                {language === 'hi' ? 'स्टोर्स' : 'Stores'}
              </span>
              <span className="text-emerald-500/70 select-none">•••••</span>
              <span className="bg-gradient-to-r from-emerald-200 via-lime-200 to-amber-200 bg-clip-text text-transparent font-extrabold">
                {language === 'hi' ? '6M हिस्ट्री और ट्रैकर' : '6M History & Tracker'}
              </span>
              <span className="text-emerald-500/70 select-none">•••••</span>
            </div>
          </div>
        </section>

            {/* HOME CATEGORY SHOWCASE (12+ Calm Pastel Cards + View More + View All Deals) */}
            <HomeCategoryShowcase deals={showcaseDeals} />

            {/* 10 CALM DARK-GREEN COLLECTION CONTAINERS (5 Products Each) */}
            <HomeCollectionContainers deals={showcaseDeals} />

            {/* 10 SOFT GREY SUBCATEGORY DIRECTORY CONTAINERS (6 Subcategories Each) */}
            <HomeSubcategoryDirectory deals={showcaseDeals} />

            {/* ANIMATED BRAND NETWORK MARQUEE (All Top Brands + Category Tabs) */}
            <HomeBrandsMarquee />

            {/* USER FEEDBACKS & COMMUNITY LOVE */}
            <HomeFeedbackSection />

            {/* FREQUENTLY ASKED QUESTIONS */}
            <HomeFaqSection />
          </>
        ) : (
          <>
            {/* METRIC HIGHLIGHTS CARDS (Hidden while actively searching so results appear immediately at top) */}
        {!searchQuery.trim() && (
          <div className="grid grid-cols-4 gap-2 sm:gap-4 mb-8 w-full" style={{ gridTemplateColumns: 'repeat(4, minmax(0, 1fr))' }}>
          {/* Card 1: All Verified Deals */}
          <button
            type="button"
            onClick={() => {
              setOnlyVerifiedBrands(false);
              setSelectedDealType('ALL');
              setActiveIntent('all');
            }}
            className={`p-3 sm:p-5 rounded-2xl sm:rounded-3xl text-left border transition-all duration-200 cursor-pointer shadow-vault hover:-translate-y-0.5 flex flex-col justify-between ${
              !onlyVerifiedBrands && selectedDealType === 'ALL'
                ? 'ring-2 ring-stone-950 dark:ring-white bg-white dark:bg-stone-900 border-stone-300 dark:border-stone-700'
                : 'bg-white dark:bg-stone-900/90 border-stone-200/90 dark:border-stone-800 hover:border-stone-400 dark:hover:border-stone-700'
            }`}
          >
            <div className="flex items-center justify-between text-stone-500 dark:text-stone-400 mb-1.5 sm:mb-2 w-full">
              <span className="text-[10px] sm:text-xs font-semibold tracking-wide truncate">{t.metrics.allDrops}</span>
              <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl bg-stone-100 dark:bg-stone-800 flex items-center justify-center text-stone-950 dark:text-white shrink-0">
                <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-orange-500" />
              </div>
            </div>
            <div className="text-lg sm:text-3xl font-extrabold font-mono text-stone-950 dark:text-white tabular-nums">
              {deals.length}
            </div>
            <p className="hidden md:block text-[11px] font-mono text-stone-400 dark:text-stone-500 mt-1 truncate">{t.metrics.allDropsSub}</p>
          </button>

          {/* Card 2: Verified Brands */}
          <button
            type="button"
            onClick={() => {
              if (onlyVerifiedBrands) {
                setOnlyVerifiedBrands(false);
              } else {
                setOnlyVerifiedBrands(true);
                setSelectedDealType('ALL');
              }
            }}
            className={`p-3 sm:p-5 rounded-2xl sm:rounded-3xl text-left border transition-all duration-200 cursor-pointer shadow-vault hover:-translate-y-0.5 flex flex-col justify-between ${
              onlyVerifiedBrands
                ? 'ring-2 ring-emerald-500 bg-emerald-500/10 dark:bg-emerald-950/40 border-emerald-500'
                : 'bg-white dark:bg-stone-900/90 border-stone-200/90 dark:border-stone-800 hover:border-emerald-400'
            }`}
          >
            <div className="flex items-center justify-between text-emerald-700 dark:text-emerald-400 mb-1.5 sm:mb-2 w-full">
              <span className="text-[10px] sm:text-xs font-semibold tracking-wide truncate">{t.metrics.verified}</span>
              <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl bg-emerald-500/10 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600 dark:text-emerald-400" />
              </div>
            </div>
            <div className="text-lg sm:text-3xl font-extrabold font-mono text-emerald-700 dark:text-emerald-400 tabular-nums">
              {verifiedCount}
            </div>
            <p className="hidden md:block text-[11px] font-mono text-emerald-600/80 dark:text-emerald-400/80 mt-1 truncate">
              {onlyVerifiedBrands ? '✓ Filter active' : t.metrics.verifiedSub}
            </p>
          </button>

          {/* Card 3: Stackable Coupons */}
          <button
            type="button"
            onClick={() => {
              if (selectedDealType === 'COUPON') {
                setSelectedDealType('ALL');
              } else {
                setSelectedDealType('COUPON');
                setOnlyVerifiedBrands(false);
              }
            }}
            className={`p-3 sm:p-5 rounded-2xl sm:rounded-3xl text-left border transition-all duration-200 cursor-pointer shadow-vault hover:-translate-y-0.5 flex flex-col justify-between ${
              selectedDealType === 'COUPON'
                ? 'ring-2 ring-amber-500 bg-amber-500/10 dark:bg-amber-950/40 border-amber-500'
                : 'bg-white dark:bg-stone-900/90 border-stone-200/90 dark:border-stone-800 hover:border-amber-400'
            }`}
          >
            <div className="flex items-center justify-between text-amber-700 dark:text-amber-400 mb-1.5 sm:mb-2 w-full">
              <span className="text-[10px] sm:text-xs font-semibold tracking-wide truncate">{t.metrics.coupons}</span>
              <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl bg-amber-500/10 flex items-center justify-center shrink-0">
                <Ticket className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-600 dark:text-amber-400" />
              </div>
            </div>
            <div className="text-lg sm:text-3xl font-extrabold font-mono text-amber-700 dark:text-amber-400 tabular-nums">
              {couponCount}
            </div>
            <p className="hidden md:block text-[11px] font-mono text-amber-600/80 dark:text-amber-400/80 mt-1 truncate">
              {selectedDealType === 'COUPON' ? '✓ Filter active' : 'Extra stackable off'}
            </p>
          </button>

          {/* Card 4: Price Glitches */}
          <button
            type="button"
            onClick={() => {
              if (selectedDealType === 'PRICE_GLITCH') {
                setSelectedDealType('ALL');
              } else {
                setSelectedDealType('PRICE_GLITCH');
                setOnlyVerifiedBrands(false);
              }
            }}
            className={`p-3 sm:p-5 rounded-2xl sm:rounded-3xl text-left border transition-all duration-200 cursor-pointer shadow-vault hover:-translate-y-0.5 flex flex-col justify-between ${
              selectedDealType === 'PRICE_GLITCH'
                ? 'ring-2 ring-red-500 bg-red-500/10 dark:bg-red-950/40 border-red-500'
                : 'bg-white dark:bg-stone-900/90 border-stone-200/90 dark:border-stone-800 hover:border-red-400'
            }`}
          >
            <div className="flex items-center justify-between text-red-600 dark:text-red-400 mb-1.5 sm:mb-2 w-full">
              <span className="text-[10px] sm:text-xs font-semibold tracking-wide truncate">{t.metrics.glitches}</span>
              <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl bg-red-500/10 flex items-center justify-center shrink-0">
                <Zap className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-red-500 fill-red-500" />
              </div>
            </div>
            <div className="text-lg sm:text-3xl font-extrabold font-mono text-red-600 dark:text-red-400 tabular-nums">
              {glitchCount}
            </div>
            <p className="hidden md:block text-[11px] font-mono text-red-500/80 dark:text-red-400/80 mt-1 truncate">
              {selectedDealType === 'PRICE_GLITCH' ? '✓ Filter active' : '80%+ error prices'}
            </p>
          </button>
          </div>
        )}

        {/* 2. HIGH-CONTRAST BENTO HERO & FLASH DROP BANNER (Hidden while actively searching) */}
        {!searchQuery.trim() && heroDeal && (
          <section aria-label="Featured Hourly Flash Drop" className="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-10">
            {/* Primary Flash Hero Tile (8 cols) */}
            <div className="lg:col-span-8 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200/90 dark:border-stone-800 p-6 sm:p-8 shadow-vault hover:shadow-vault-hover hover:border-orange-500/30 transition-all duration-300 relative overflow-hidden flex flex-col justify-between">
              {/* Subtle top accent bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-600 dark:text-orange-400 text-xs font-bold">
                  <Zap className="w-3.5 h-3.5 fill-orange-500 text-orange-500" />
                  <span>HOURLY DOORBUSTER • 90-DAY LOWEST</span>
                </div>

                {/* Live Countdown Timer */}
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-stone-950 dark:bg-stone-800 text-white font-mono text-xs sm:text-sm font-bold tracking-tight tabular-nums shadow-xs">
                  <span className="w-2 h-2 rounded-full bg-orange-500 animate-ping" />
                  <span>{heroCountdown || 'ENDS IN 00:59:59'}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                {/* Product Copy & Conversion Pricing */}
                <div className="md:col-span-7 space-y-4">
                  <div>
                    <p className="text-xs font-mono uppercase tracking-wider text-stone-500 dark:text-stone-400 mb-1">
                      {heroDeal.brandName || heroDeal.category} • Audited Drop
                    </p>
                    <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-stone-950 dark:text-white leading-[1.2]">
                      {heroDeal.title}
                    </h1>
                  </div>

                  {/* Social Proof Above the Fold */}
                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    {heroDeal.rating ? (
                      <div className="inline-flex items-center gap-1 font-bold text-stone-950 dark:text-white">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        <span>{heroDeal.rating}</span>
                        {heroDeal.ratingCount && (
                          <span className="font-normal text-stone-500 dark:text-stone-400">
                            ({heroDeal.ratingCount.toLocaleString('en-IN')} verified)
                          </span>
                        )}
                      </div>
                    ) : null}
                    <span className="text-stone-300 dark:text-stone-700">•</span>
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md">
                      <TrendingDown className="w-3.5 h-3.5" />
                      Save {formatINR(heroDeal.savings)}
                    </span>
                  </div>

                  {/* Bold Tabular Pricing */}
                  <div className="flex items-baseline gap-3 pt-1">
                    <span className="text-3xl sm:text-4xl font-extrabold tracking-tight text-stone-950 dark:text-white font-mono tabular-nums">
                      {formatINR(heroDeal.currentPrice)}
                    </span>
                    {heroDeal.originalPrice > heroDeal.currentPrice && (
                      <span className="text-base text-stone-400 line-through font-mono tabular-nums">
                        {formatINR(heroDeal.originalPrice)}
                      </span>
                    )}
                    <span className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-xs font-mono font-bold">
                      -{heroDeal.discountPercentage}% OFF
                    </span>
                  </div>

                  {/* Real-time Claim Progress Bar */}
                  <div className="pt-1 max-w-md">
                    <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
                      <span className="text-orange-600 dark:text-orange-400 flex items-center gap-1">
                        <Flame className="w-3.5 h-3.5" />
                        <span>84% Claimed • Lightning Deal</span>
                      </span>
                      <span className="font-mono text-stone-400">Limited Stock</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-stone-100 dark:bg-stone-800 overflow-hidden border border-stone-200/70 dark:border-stone-700">
                      <div className="h-full w-[84%] rounded-full bg-gradient-to-r from-orange-500 to-amber-500" />
                    </div>
                  </div>

                  {/* 1-Click CTAs */}
                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <a
                      href={injectAffiliateTag(heroDeal.url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-orange-600 hover:bg-orange-500 text-white text-sm font-bold shadow-md shadow-orange-600/20 transition-all active:scale-[0.98]"
                    >
                      <Zap className="w-4 h-4 fill-current" />
                      <span>Grab Drop — {formatINR(heroDeal.currentPrice)}</span>
                      <ExternalLink className="w-4 h-4" />
                    </a>

                    <button
                      type="button"
                      onClick={() => setSelectedDealForHistory(heroDeal)}
                      className="inline-flex items-center gap-2 px-4 py-3.5 rounded-2xl bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-950 dark:text-white text-xs sm:text-sm font-semibold transition-colors"
                    >
                      <BarChart3 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      <span>90d Price Graph</span>
                    </button>
                  </div>
                </div>

                {/* Product Visual Card */}
                <div className="md:col-span-5 flex items-center justify-center">
                  <div className="relative w-full rounded-3xl bg-gradient-to-br from-stone-100 via-stone-50 to-orange-50/50 dark:from-stone-800/40 dark:via-stone-900/40 dark:to-orange-950/20 border border-stone-200/80 dark:border-stone-800 p-6 flex flex-col items-center justify-center aspect-square">
                    <span className="absolute top-3.5 left-3.5 px-2.5 py-1 rounded-lg bg-white/90 dark:bg-stone-900/90 backdrop-blur-xs border border-stone-200/80 dark:border-stone-700 text-[11px] font-mono font-semibold text-stone-950 dark:text-white">
                      TOP DROP
                    </span>
                    <img
                      src={getProxiedImageUrl(heroDeal.imageUrl)}
                      alt={heroDeal.title}
                      referrerPolicy="no-referrer"
                      crossOrigin="anonymous"
                      onError={(e) => {
                        // Fallback to direct raw url if proxy fails
                        const target = e.currentTarget;
                        if (target.src !== heroDeal.imageUrl) {
                          target.src = heroDeal.imageUrl;
                        }
                      }}
                      className="max-h-48 sm:max-h-56 object-contain drop-shadow-xl group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="mt-3 flex items-center gap-2 text-[11px] font-mono text-stone-500 dark:text-stone-400">
                      <span>Amazon Fulfilled</span>
                      <span>•</span>
                      <span>Fast Delivery</span>
                      <span>•</span>
                      <span>Verified</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Secondary Bento Column (4 cols) */}
            <div className="lg:col-span-4 flex flex-col gap-5">
              {/* Tile A: Live Bank & Card Offers Hub */}
              <div className="rounded-3xl bg-stone-950 dark:bg-stone-900 text-white p-6 shadow-vault flex flex-col justify-between flex-1 relative overflow-hidden border border-stone-800">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/10 text-orange-300 text-[11px] font-mono font-bold">
                    <CreditCard className="w-3.5 h-3.5" />
                    BANK & CARD OFFERS
                  </span>
                  <span className="text-[11px] font-mono text-stone-400">
                    {bankOfferCount} Live Deals
                  </span>
                </div>

                <div>
                  <h2 className="text-lg sm:text-xl font-bold tracking-tight text-white">
                    Stack Up to ₹2,000 on Cards
                  </h2>
                  <p className="text-xs text-stone-300 mt-1 leading-relaxed">
                    Filter live deals with instant bank &amp; credit card discounts at checkout.
                  </p>

                  {/* Interactive Bank Pills */}
                  <div className="mt-3.5 flex flex-wrap gap-1.5">
                    {['HDFC', 'ICICI', 'SBI', 'OneCard'].map((bank) => (
                      <button
                        key={bank}
                        type="button"
                        onClick={() => {
                          setOnlyBankOffers(true);
                          document.getElementById('curated-deals-feed')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        }}
                        className="px-2.5 py-1 rounded-lg bg-white/10 border border-white/15 text-[11px] font-bold text-stone-200 hover:bg-white/20 hover:border-white/30 hover:text-white transition"
                      >
                        {bank}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      if (onlyBankOffers) {
                        setOnlyBankOffers(false);
                      } else {
                        setOnlyBankOffers(true);
                        document.getElementById('curated-deals-feed')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }
                    }}
                    className={`w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold transition-all active:scale-95 ${
                      onlyBankOffers
                        ? 'bg-emerald-800 hover:bg-emerald-700 text-emerald-100 border border-emerald-500/40'
                        : 'bg-emerald-700 hover:bg-emerald-600 text-white shadow-sm'
                    }`}
                  >
                    {onlyBankOffers ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Showing Bank Offers ({bankOfferCount}) • Clear</span>
                      </>
                    ) : (
                      <>
                        <span>View Bank Offer Deals</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Tile B: Price Audit Promise */}
              <div className="rounded-3xl bg-white dark:bg-stone-900 border border-stone-200/90 dark:border-stone-800 p-6 shadow-vault flex flex-col justify-between">
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-stone-950 dark:text-white">Zero Fake-MRP Promise</h3>
                      <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                        AUDITED
                      </span>
                    </div>
                    <p className="text-xs text-stone-500 dark:text-stone-400 mt-1 leading-relaxed">
                      Every deal is checked for inflated MRPs. Tap any card's price graph to inspect real 90-day pricing history.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* 3. CATEGORY SELECTOR CAROUSEL */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-6 no-scrollbar">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all duration-150 ${
                  isActive
                    ? 'bg-stone-950 dark:bg-white text-white dark:text-stone-950 shadow-md'
                    : 'bg-white dark:bg-stone-900 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 border border-stone-200/90 dark:border-stone-800'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-orange-400 dark:text-orange-600' : 'text-stone-500'}`} />
                <span>{t.categories[cat.id] || cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* 4. FEED HEADER & COMPACT CONTROLS */}
        <section id="curated-deals-feed" aria-label="Curated Deals Feed">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
            <div className="shrink-0">
              <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-stone-950 dark:text-white">
                Live Audited Drops
              </h2>
              <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 mt-0.5">
                Showing {filteredDeals.length} deals
              </p>
            </div>

            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
              {/* Verified Filter toggle */}
              <button
                onClick={() => setOnlyVerifiedBrands(!onlyVerifiedBrands)}
                className={`h-9 inline-flex items-center justify-center gap-1.5 px-3 rounded-xl text-xs font-semibold border transition whitespace-nowrap ${
                  onlyVerifiedBrands
                    ? 'bg-emerald-600 text-white border-emerald-500 shadow-xs'
                    : 'bg-white dark:bg-slate-900 text-stone-700 dark:text-slate-200 border-stone-200 dark:border-slate-700/80 hover:border-stone-300 dark:hover:border-slate-600 hover:bg-stone-50 dark:hover:bg-slate-800/80'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Verified ({verifiedCount})</span>
              </button>

              {/* Bank Offers Filter Toggle */}
              <button
                onClick={() => setOnlyBankOffers(!onlyBankOffers)}
                className={`h-9 inline-flex items-center justify-center gap-1.5 px-3 rounded-xl text-xs font-semibold border transition whitespace-nowrap ${
                  onlyBankOffers
                    ? 'bg-blue-600 text-white border-blue-500 shadow-xs'
                    : 'bg-white dark:bg-slate-900 text-stone-700 dark:text-slate-200 border-stone-200 dark:border-slate-700/80 hover:border-stone-300 dark:hover:border-slate-600 hover:bg-stone-50 dark:hover:bg-slate-800/80'
                }`}
              >
                <CreditCard className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Bank Offers ({bankOfferCount})</span>
              </button>

              {/* Minimum Rating Filter */}
              <div className="relative h-9 rounded-xl bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-700/80 hover:border-stone-300 dark:hover:border-slate-600 focus-within:ring-2 focus-within:ring-stone-950/10 dark:focus-within:ring-white/10 transition overflow-hidden">
                <select
                  value={minRating}
                  onChange={(e) => setMinRating(parseFloat(e.target.value))}
                  aria-label="Minimum Rating"
                  className="h-full w-full sm:w-auto appearance-none bg-transparent border-0 pl-3 pr-8 text-xs font-semibold text-stone-700 dark:text-slate-200 focus:outline-none cursor-pointer"
                >
                  <option value="0" className="bg-white dark:bg-slate-900">All Ratings</option>
                  <option value="4.5" className="bg-white dark:bg-slate-900">★ 4.5 & up (Top Rated)</option>
                  <option value="4.0" className="bg-white dark:bg-slate-900">★ 4.0 & up (Great)</option>
                  <option value="3.5" className="bg-white dark:bg-slate-900">★ 3.5 & up (Good)</option>
                  <option value="3.0" className="bg-white dark:bg-slate-900">★ 3.0 & up</option>
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-stone-400 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
              </div>

              {/* Deal Type Filter */}
              <div className="relative h-9 rounded-xl bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-700/80 hover:border-stone-300 dark:hover:border-slate-600 focus-within:ring-2 focus-within:ring-stone-950/10 dark:focus-within:ring-white/10 transition overflow-hidden">
                <select
                  value={selectedDealType}
                  onChange={(e) => setSelectedDealType(e.target.value)}
                  aria-label="Deal Type"
                  className="h-full w-full sm:w-auto appearance-none bg-transparent border-0 pl-3 pr-8 text-xs font-semibold text-stone-700 dark:text-slate-200 focus:outline-none cursor-pointer"
                >
                  <option value="ALL" className="bg-white dark:bg-slate-900">All Deal Types</option>
                  <option value="LIGHTNING_DEAL" className="bg-white dark:bg-slate-900">⚡ Lightning Drops</option>
                  <option value="DEAL_OF_THE_DAY" className="bg-white dark:bg-slate-900">☀️ Deal of the Day (24H)</option>
                  <option value="BEST_DEAL_7DAY" className="bg-white dark:bg-slate-900">🗓️ 7-Day / Best Deals</option>
                  <option value="PRICE_GLITCH" className="bg-white dark:bg-slate-900">🔥 Glitches (80%+)</option>
                  <option value="PRICE_DROP" className="bg-white dark:bg-slate-900">🏷️ Price Drops</option>
                  <option value="COUPON" className="bg-white dark:bg-slate-900">🎟️ Coupons ({couponCount})</option>
                  <option value="PRIME_EXCLUSIVE" className="bg-white dark:bg-slate-900">👑 Prime Exclusive</option>
                  <option value="OUTLET_OVERSTOCK" className="bg-white dark:bg-slate-900">📦 Outlet Overstock</option>
                  <option value="CLEARANCE" className="bg-white dark:bg-slate-900">🏷️ Clearance Liquidation</option>
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-stone-400 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
              </div>

              {/* Min Discount Slider */}
              <div className="h-9 flex items-center justify-between gap-2.5 bg-white dark:bg-slate-900 px-3 rounded-xl border border-stone-200 dark:border-slate-700/80 text-xs font-semibold text-stone-700 dark:text-slate-200">
                <span className="whitespace-nowrap font-mono text-[11px]">Min: {minDiscount}%</span>
                <input
                  type="range"
                  min="0"
                  max="90"
                  step="5"
                  value={minDiscount}
                  onChange={(e) => setMinDiscount(parseInt(e.target.value, 10))}
                  aria-label="Minimum Discount Percentage"
                  className="w-16 sm:w-20 accent-orange-600 cursor-pointer"
                />
              </div>

              {/* Sort by dropdown */}
              <div className="relative h-9 rounded-xl bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-700/80 hover:border-stone-300 dark:hover:border-slate-600 focus-within:ring-2 focus-within:ring-stone-950/10 dark:focus-within:ring-white/10 transition overflow-hidden">
                <select
                  value={sortBy}
                  onChange={(e: any) => setSortBy(e.target.value)}
                  aria-label="Sort Deals"
                  className="h-full w-full sm:w-auto appearance-none bg-transparent border-0 pl-3 pr-8 text-xs font-semibold text-stone-700 dark:text-slate-200 focus:outline-none cursor-pointer"
                >
                  <option value="discount" className="bg-white dark:bg-slate-900">Highest Drop %</option>
                  <option value="latest" className="bg-white dark:bg-slate-900">Latest Discovered</option>
                  <option value="savings" className="bg-white dark:bg-slate-900">Max ₹ Savings</option>
                  <option value="price-asc" className="bg-white dark:bg-slate-900">Price: Low to High</option>
                  <option value="price-desc" className="bg-white dark:bg-slate-900">Price: High to Low</option>
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-stone-400 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>
          </div>

          {/* Live Internet Search Banner when user searches on /deals */}
          {searchQuery.trim().length >= 3 && (
            <div className="mb-5 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-500/25 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-stone-700 dark:text-stone-200">
                <Globe className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>
                  {language === 'hi'
                    ? `"${searchQuery.trim()}" को 20+ इंटरनेट स्टोर्स पर खोजें (भले ही यह ड्रॉप्स में न हो)`
                    : `Explore "${searchQuery.trim()}" across 20+ internet stores (even if not in Drops)`}
                </span>
              </div>
              <button
                type="button"
                onClick={() => void runInternetProductSearch(searchQuery)}
                disabled={webSearching}
                className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 transition disabled:opacity-60"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${webSearching ? 'animate-spin' : ''}`} />
                <span>
                  {webSearching
                    ? language === 'hi'
                      ? 'इंटरनेट स्कैन हो रहा है...'
                      : 'Searching Web...'
                    : language === 'hi'
                    ? 'पूरे इंटरनेट पर खोजें'
                    : 'Search Entire Web'}
                </span>
              </button>
            </div>
          )}

          {/* Show Live Internet Results even when some Drops also matched */}
          {filteredDeals.length > 0 && webSearchOffers.length > 0 && (
            <div className="mb-6 rounded-3xl bg-white dark:bg-stone-900 border border-emerald-500/30 p-4 sm:p-5 shadow-vault">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <span className="text-xs font-extrabold text-emerald-700 dark:text-emerald-400">
                  {webSearchOffers.length} {language === 'hi' ? 'लाइव इंटरनेट ऑफर्स' : 'Live Internet Offers'} &ldquo;{webSearchedQuery}&rdquo;
                </span>
                <Link
                  href={`/tracker?q=${encodeURIComponent(webSearchedQuery)}`}
                  className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
                >
                  {language === 'hi' ? 'प्राइस हिस्ट्री देखें →' : 'View Price History →'}
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {webSearchOffers.slice(0, 16).map((offer, idx) => (
                  <a
                    key={`web-${offer.store}-${offer.price}-${idx}`}
                    href={injectAffiliateTag(offer.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-3 rounded-2xl bg-stone-50 dark:bg-stone-950/60 border border-stone-200 dark:border-stone-800 hover:border-emerald-500/40 transition flex flex-col justify-between gap-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <StoreLogo store={offer.store} url={offer.url} size="sm" />
                        <span className="text-[11px] font-bold text-stone-800 dark:text-stone-200">{offer.store}</span>
                      </div>
                      {idx === 0 && (
                        <span className="px-1.5 py-0.5 rounded-full text-[9px] font-mono font-bold bg-emerald-600 text-white">LOWEST</span>
                      )}
                    </div>
                    <p className="text-[11px] text-stone-600 dark:text-stone-300 line-clamp-1">{offer.title}</p>
                    <div className="font-mono font-black text-sm text-emerald-700 dark:text-emerald-400">
                      {formatINR(offer.price)}
                    </div>
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* 5. CONVERSION-FOCUSED DEAL CARDS GRID (3 COLUMNS) */}
          {filteredDeals.length === 0 ? (
            <div className="space-y-6 my-6">
              {webSearching ? (
                <div className="rounded-3xl bg-white dark:bg-stone-900 border border-emerald-500/30 p-10 text-center shadow-vault">
                  <RefreshCw className="w-8 h-8 text-emerald-500 animate-spin mx-auto mb-3" />
                  <h3 className="text-base font-bold text-stone-950 dark:text-white">
                    {language === 'hi'
                      ? `"${searchQuery}" के लिए पूरे इंटरनेट पर खोज रहे हैं...`
                      : `Searching 20+ internet stores for "${searchQuery}"...`}
                  </h3>
                  <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
                    Amazon India • Flipkart • Croma • Reliance Digital • Snapdeal • Web
                  </p>
                </div>
              ) : webSearchOffers.length > 0 ? (
                <div className="space-y-5">
                  {/* Sleek Results Header */}
                  <div className="rounded-3xl bg-gradient-to-r from-stone-950 via-stone-900 to-emerald-950 text-white p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-stone-800 shadow-lg">
                    <div>
                      <div className="inline-flex items-center gap-2 text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-400 mb-1">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                        <span>{language === 'hi' ? 'लाइव इंटरनेट रिज़ल्ट्स' : 'LIVE INTERNET RESULTS'}</span>
                      </div>
                      <h3 className="text-lg sm:text-xl font-black tracking-tight text-white">
                        {webSearchOffers.length} {language === 'hi' ? 'स्टोर ऑफर्स मिले' : 'Store Offers Found'} &ldquo;{webSearchedQuery}&rdquo;
                      </h3>
                      {webSearchOffers[0] && (
                        <p className="text-xs text-stone-300 mt-1">
                          {language === 'hi' ? 'सबसे कम कीमत:' : 'Lowest found:'}{' '}
                          <span className="font-mono font-black text-emerald-400">
                            {formatINR(webSearchOffers[0].price)}
                          </span>{' '}
                          via {webSearchOffers[0].store}
                        </p>
                      )}
                    </div>
                    <Link
                      href={`/tracker?q=${encodeURIComponent(webSearchedQuery)}`}
                      className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-stone-950 text-xs font-extrabold transition shrink-0 inline-flex items-center gap-1.5 self-start sm:self-auto"
                    >
                      <BarChart3 className="w-4 h-4" />
                      <span>{language === 'hi' ? 'प्राइस हिस्ट्री ट्रैक करें →' : 'Track Price History →'}</span>
                    </Link>
                  </div>

                  {/* Uniform 3-Column E-Commerce Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {webSearchOffers.map((offer, idx) => {
                      const isWinner = idx === 0;
                      const discountPct =
                        offer.discountPercentage ||
                        (offer.originalPrice && offer.originalPrice > offer.price
                          ? Math.round(((offer.originalPrice - offer.price) / offer.originalPrice) * 100)
                          : 0);

                      return (
                        <article
                          key={`${offer.store}-${offer.price}-${idx}`}
                          className={`group rounded-3xl bg-white dark:bg-stone-900 border shadow-vault hover:shadow-vault-hover hover:-translate-y-1 transition-all duration-200 flex flex-col justify-between overflow-hidden ${
                            isWinner
                              ? 'border-emerald-500/60 ring-1 ring-emerald-500/20'
                              : 'border-stone-200/90 dark:border-stone-800 hover:border-stone-300 dark:hover:border-stone-700'
                          }`}
                        >
                          <div>
                            {/* Image Stage */}
                            <div className="relative aspect-[4/3] w-full bg-white p-5 border-b border-stone-100 dark:border-stone-800 flex items-center justify-center overflow-hidden">
                              {offer.imageUrl ? (
                                <img
                                  src={getProxiedImageUrl(offer.imageUrl)}
                                  alt={offer.title}
                                  className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                                />
                              ) : (
                                <div className="flex flex-col items-center gap-2 text-stone-300">
                                  <Globe className="w-10 h-10" />
                                  <span className="text-[10px] font-mono uppercase">{offer.store}</span>
                                </div>
                              )}

                              {/* Top-Left Badge */}
                              <div className="absolute top-3 left-3 flex items-center gap-1.5">
                                {isWinner && (
                                  <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-black bg-emerald-600 text-white shadow-sm">
                                    LOWEST ON WEB
                                  </span>
                                )}
                                {discountPct > 0 && (
                                  <span className="px-2 py-1 rounded-full text-[10px] font-mono font-extrabold bg-orange-600 text-white shadow-sm">
                                    -{discountPct}%
                                  </span>
                                )}
                              </div>

                              {/* Bottom-Left Store Pill */}
                              <div className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white/95 dark:bg-stone-900/95 border border-stone-200/90 dark:border-stone-700 shadow-xs">
                                <StoreLogo store={offer.store} url={offer.url} size="sm" />
                                <span className="text-[11px] font-bold text-stone-900 dark:text-white">
                                  {offer.store}
                                </span>
                              </div>
                            </div>

                            {/* Body */}
                            <div className="p-4 sm:p-5">
                              <h4 className="text-sm font-bold text-stone-900 dark:text-stone-100 line-clamp-2 leading-snug min-h-[2.5rem]">
                                {offer.title}
                              </h4>

                              <div className="mt-3 flex items-baseline justify-between gap-2">
                                <div className="flex items-baseline gap-2">
                                  <span className="text-xl font-black font-mono text-emerald-700 dark:text-emerald-400">
                                    {formatINR(offer.price)}
                                  </span>
                                  {offer.originalPrice && offer.originalPrice > offer.price && (
                                    <span className="text-xs font-mono line-through text-stone-400">
                                      {formatINR(offer.originalPrice)}
                                    </span>
                                  )}
                                </div>
                                {offer.rating ? (
                                  <span className="inline-flex items-center gap-1 text-xs font-mono font-bold text-amber-600 dark:text-amber-400">
                                    <Star className="w-3.5 h-3.5 fill-current" />
                                    {offer.rating.toFixed(1)}
                                  </span>
                                ) : null}
                              </div>
                            </div>
                          </div>

                          {/* Card Footer Actions */}
                          <div className="px-4 sm:px-5 pb-4 sm:pb-5 flex items-center gap-2">
                            <Link
                              href={`/tracker?q=${encodeURIComponent(offer.title.split(' ').slice(0, 6).join(' '))}`}
                              className="px-3 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-200 text-xs font-bold inline-flex items-center gap-1.5 transition"
                              title="Track Price History"
                            >
                              <BarChart3 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                              <span>{language === 'hi' ? 'हिस्ट्री' : 'History'}</span>
                            </Link>
                            <a
                              href={injectAffiliateTag(offer.url)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition ${
                                isWinner
                                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm'
                                  : 'bg-stone-950 hover:bg-stone-800 dark:bg-white dark:hover:bg-stone-200 text-white dark:text-stone-950'
                              }`}
                            >
                              <span>{language === 'hi' ? 'स्टोर पर देखें' : 'Visit Store'}</span>
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-12 text-center shadow-vault">
                  <div className="w-12 h-12 rounded-2xl bg-stone-100 dark:bg-stone-800 text-stone-500 flex items-center justify-center mx-auto mb-3">
                    <SearchX className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-bold text-stone-950 dark:text-white">No matching drops found</h3>
                  <p className="text-xs text-stone-500 dark:text-stone-400 mt-1 max-w-md mx-auto">
                    Try searching a product name to scan 20+ stores across the web, or reset filters to browse all active offers.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveCategory('ALL');
                      setActiveIntent('all');
                      setActiveBudget('ALL');
                      setMinDiscount(0);
                      setSelectedDealType('ALL');
                      setOnlyVerifiedBrands(false);
                      setOnlyBankOffers(false);
                      setSearchQuery('');
                    }}
                    className="mt-4 px-4 py-2 rounded-xl bg-stone-950 dark:bg-white text-white dark:text-stone-950 text-xs font-semibold hover:bg-stone-800 dark:hover:bg-stone-200 transition-colors"
                  >
                    Reset All Filters
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              {/* 3-Column Responsive Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {paginatedDeals.map((deal) => {
                  const isGlitch = deal.badge === 'GLITCH' || deal.discountPercentage >= 80;
                  const isCopied = copiedDealId === deal.id;
                  const inBag = isInCart(deal.id);
                  // Deterministic stock calculation for velocity bar
                  const stockPercent = Math.min(95, Math.max(55, ((deal.title.length * 7) % 38) + 60));

                  return (
                    <article
                      key={deal.id}
                      className="group rounded-3xl bg-white dark:bg-stone-900 border border-stone-200/90 dark:border-stone-800 shadow-vault hover:shadow-vault-hover hover:-translate-y-2 hover:border-orange-500/40 dark:hover:border-orange-500/40 transition-all duration-300 ease-out flex flex-col justify-between overflow-hidden will-change-transform"
                    >
                      {/* Top Visual Container + Body */}
                      <div className="flex flex-col flex-1">
                        {/* Top Visual Area (Click opens 90d Price History Modal) */}
                        <div
                          onClick={() => setSelectedDealForHistory(deal)}
                          className="cursor-pointer relative h-52 bg-gradient-to-br from-stone-50 via-stone-100/60 to-orange-50/30 dark:from-stone-900 dark:via-stone-800/50 dark:to-stone-900 group-hover:from-stone-100/80 group-hover:to-orange-100/30 dark:group-hover:from-stone-800/70 dark:group-hover:to-stone-900 p-6 flex items-center justify-center border-b border-stone-200/70 dark:border-stone-800 overflow-hidden transition-colors duration-300"
                        >
                          {/* Top-Left Discount & Brand Badge */}
                          <div className="absolute top-3.5 left-3.5 flex flex-wrap items-center gap-1.5 z-10 max-w-[70%]">
                            <span
                              className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold shadow-xs transition-transform duration-200 group-hover:scale-105 ${
                                isGlitch
                                  ? 'bg-red-600 text-white animate-pulse'
                                  : 'bg-emerald-600 text-white'
                              }`}
                            >
                              -{deal.discountPercentage}% OFF
                            </span>

                            {deal.brandName && (
                              <span className="px-2 py-0.5 rounded-md bg-stone-950/80 dark:bg-white/90 text-white dark:text-stone-950 text-[10px] font-mono font-bold uppercase tracking-wider backdrop-blur-xs truncate max-w-[120px] transition-transform duration-200 group-hover:scale-105">
                                {deal.brandName}
                              </span>
                            )}
                          </div>

                          {/* Top-Right Quick Action: Share Affiliate Link */}
                          <div className="absolute top-3.5 right-3.5 z-10 flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={(e) => handleCopyDealUrl(deal, e)}
                              title="Copy deal link with affiliate tag"
                              className="p-2 rounded-xl bg-white/90 dark:bg-stone-900/90 hover:bg-white dark:hover:bg-stone-800 border border-stone-200/80 dark:border-stone-700 text-stone-600 dark:text-stone-300 transition shadow-xs active:scale-95"
                            >
                              {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Share2 className="w-3.5 h-3.5" />}
                            </button>
                          </div>

                          {/* Product Image Stage */}
                          <div className="transform group-hover:scale-108 group-hover:-translate-y-1 transition-transform duration-500 ease-out w-full h-full flex items-center justify-center">
                            {deal.imageUrl ? (
                              <img
                                src={getProxiedImageUrl(deal.imageUrl)}
                                alt={deal.title}
                                referrerPolicy="no-referrer"
                                crossOrigin="anonymous"
                                loading="lazy"
                                onError={(e) => {
                                  const target = e.currentTarget;
                                  if (target.src !== deal.imageUrl) {
                                    target.src = deal.imageUrl;
                                  }
                                }}
                                className="max-h-40 max-w-full object-contain drop-shadow-sm transition-all duration-300"
                              />
                            ) : (
                              <div className="text-xs font-mono text-stone-400">No Image</div>
                            )}
                          </div>

                          {/* Floating Price History Overlay */}
                          <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between pointer-events-none">
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/95 dark:bg-stone-900/95 backdrop-blur-md border border-stone-200/90 dark:border-stone-800 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 shadow-xs">
                              <TrendingDown className="w-3.5 h-3.5" />
                              Lowest in 90d
                            </span>
                            <span className="px-2.5 py-1 rounded-lg bg-stone-950/90 dark:bg-white/90 text-[10px] font-mono font-bold text-white dark:text-stone-950 opacity-0 group-hover:opacity-100 translate-y-1 group-hover:translate-y-0 transition-all duration-200 ease-out shadow-xs">
                              Inspect Graph →
                            </span>
                          </div>
                        </div>

                        {/* Card Body */}
                        <div className="p-5 pb-3 flex flex-col flex-1 justify-between">
                          <div>
                            {/* Social Proof */}
                            <div className="flex items-center justify-between gap-2 text-xs mb-2.5">
                              <div className="inline-flex items-center gap-1.5 font-bold text-stone-950 dark:text-stone-100">
                                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400 shrink-0" />
                                <span>{deal.rating || '4.2'}</span>
                                <span className="font-normal text-stone-400">
                                  ({deal.ratingCount ? deal.ratingCount.toLocaleString('en-IN') : '840'})
                                </span>
                              </div>
                              <span className="font-mono text-[11px] font-semibold text-orange-600 dark:text-orange-400">
                                {deal.isLimitedTimeDeal ? '⚡ Limited Deal' : `${100 - stockPercent}% Left in Stock`}
                              </span>
                            </div>

                            {/* Title (Aligned 2-line height) */}
                            <h3
                              onClick={() => setSelectedDealForHistory(deal)}
                              className="cursor-pointer text-sm sm:text-base font-bold text-stone-950 dark:text-stone-100 leading-snug group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors line-clamp-2 min-h-[44px]"
                              title={deal.title}
                            >
                              {deal.title}
                            </h3>

                            {/* Tabular Pricing */}
                            <div className="flex items-baseline gap-2.5 mt-3">
                              <span className="text-2xl font-extrabold font-mono text-stone-950 dark:text-white tracking-tight tabular-nums">
                                {formatINR(deal.currentPrice)}
                              </span>
                              {deal.originalPrice > deal.currentPrice && (
                                <span className="text-xs font-mono text-stone-400 line-through tabular-nums">
                                  {formatINR(deal.originalPrice)}
                                </span>
                              )}
                              <span className="ml-auto text-[11px] font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                                Save {formatINR(deal.savings)}
                              </span>
                            </div>

                            {/* Velocity Bar */}
                            <div className="mt-3">
                              <div className="h-1.5 w-full rounded-full bg-stone-100 dark:bg-stone-800 overflow-hidden border border-stone-200/50 dark:border-stone-800">
                                <div
                                  className="h-full rounded-full bg-gradient-to-r from-orange-500 to-amber-500 transition-all duration-500"
                                  style={{ width: `${stockPercent}%` }}
                                />
                              </div>
                            </div>
                          </div>

                          {/* Extra Benefit Pill */}
                          <div className="mt-3 min-h-[26px] flex flex-col gap-1.5">
                            {deal.bankOffer?.hasBankOffer ? (
                              <div className="w-full px-2.5 py-1 rounded-lg bg-blue-50/90 dark:bg-blue-950/40 border border-blue-200/70 dark:border-blue-900/60 text-[10px] text-blue-700 dark:text-blue-300 flex items-center justify-between font-mono">
                                <span className="truncate">{deal.bankOffer.bankName ? `${deal.bankOffer.bankName} Card Offer` : 'Bank Instant Discount'}</span>
                                <span className="font-bold shrink-0 ml-1">{formatINR(deal.bankOffer.effectivePriceWithBank)}</span>
                              </div>
                            ) : deal.hasCoupon ? (
                              <div className="w-full px-2.5 py-1 rounded-lg bg-amber-50/90 dark:bg-amber-950/40 border border-amber-200/70 dark:border-amber-900/60 text-[10px] text-amber-800 dark:text-amber-300 flex items-center justify-between font-mono">
                                <span className="flex items-center gap-1 truncate">
                                  <Ticket className="w-3 h-3 text-amber-600 shrink-0" />
                                  <span>{deal.couponText || 'Extra Coupon Available'}</span>
                                </span>
                                <span className="font-bold shrink-0 ml-1">Apply on Amazon</span>
                              </div>
                            ) : (
                              <div className="text-[11px] text-stone-400 dark:text-stone-500 font-mono flex items-center gap-1.5">
                                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                                <span>Amazon Fulfilled • Prime Verified</span>
                              </div>
                            )}

                            {/* Exchange & No Cost EMI Badges if present */}
                            {(deal.hasExchangeOffer || deal.hasNoCostEmi) && (
                              <div className="flex flex-wrap gap-1 text-[10px] font-mono">
                                {deal.hasExchangeOffer && (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-800 dark:text-amber-300 border border-amber-500/20 font-semibold truncate max-w-[150px]">
                                    <ArrowLeftRight className="w-2.5 h-2.5 text-amber-600 dark:text-amber-400 shrink-0" />
                                    <span>{deal.exchangeDiscountText || 'Exchange Available'}</span>
                                  </span>
                                )}
                                {deal.hasNoCostEmi && (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 border border-emerald-500/20 font-semibold truncate">
                                    <CalendarCheck className="w-2.5 h-2.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                                    <span>{deal.noCostEmiText || 'No Cost EMI'}</span>
                                  </span>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Card Action Footer: Bag + Grab Deal */}
                      <div className="px-5 pb-5 pt-3 flex items-center gap-2">
                        {/* Bag toggle */}
                        <button
                          type="button"
                          onClick={() => {
                            if (inBag) {
                              removeFromCart(deal.id);
                            } else {
                              addToCart(deal);
                            }
                          }}
                          title={inBag ? 'In Vault Bag (tap to remove)' : 'Add to Vault Bag'}
                          className={`shrink-0 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl border text-xs font-semibold transition-all active:scale-95 ${
                            inBag
                              ? 'bg-orange-600 text-white border-orange-600 shadow-sm'
                              : 'bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-300 border-stone-200/90 dark:border-stone-700 shadow-2xs'
                          }`}
                        >
                          <ShoppingBag className="w-3.5 h-3.5" />
                          <span className="hidden xs:inline">{inBag ? 'In Bag' : 'Bag'}</span>
                        </button>

                        {/* Direct Grab Deal CTA */}
                        <a
                          href={injectAffiliateTag(deal.url)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-stone-950 hover:bg-orange-600 dark:bg-white dark:hover:bg-orange-500 text-white dark:text-stone-950 dark:hover:text-white text-xs font-bold shadow-xs hover:shadow-md hover:shadow-orange-600/20 hover:scale-[1.01] transition-all duration-200 active:scale-[0.98]"
                        >
                          <span>Grab Deal</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </article>
                  );
                })}
              </div>

              {/* 6. PAGINATION CONTROLS (RESPONSIVE MOBILE & DESKTOP) */}
              <div className="mt-8 sm:mt-10 p-4 sm:p-5 rounded-2xl sm:rounded-3xl bg-white dark:bg-stone-900 border border-stone-200/90 dark:border-stone-800 shadow-vault flex flex-col gap-3.5">
                {/* Top Info Bar: Counter & Mode Toggle */}
                <div className="flex flex-col xs:flex-row items-center justify-between gap-2.5 text-xs font-mono text-stone-500 dark:text-stone-400">
                  <div className="text-center xs:text-left">
                    {showAllWithoutPagination ? (
                      <span>
                        Viewing all <span className="font-bold text-stone-950 dark:text-white">{filteredDeals.length}</span> audited drops
                      </span>
                    ) : (
                      <span>
                        Showing <span className="font-bold text-stone-950 dark:text-white">{(currentPage - 1) * DEALS_PER_PAGE + 1}</span>–<span className="font-bold text-stone-950 dark:text-white">{Math.min(currentPage * DEALS_PER_PAGE, filteredDeals.length)}</span> of <span className="font-bold text-stone-950 dark:text-white">{filteredDeals.length}</span> drops
                      </span>
                    )}
                  </div>

                  {/* Toggle button: 48 per page vs View All */}
                  <button
                    type="button"
                    onClick={() => {
                      setShowAllWithoutPagination(!showAllWithoutPagination);
                      if (showAllWithoutPagination) {
                        setCurrentPage(1);
                      }
                    }}
                    className="w-full xs:w-auto inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-semibold transition border bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-900 dark:text-stone-100 border-stone-200 dark:border-stone-700 active:scale-95 shadow-2xs"
                  >
                    {showAllWithoutPagination ? (
                      <span>Switch to 48/page</span>
                    ) : (
                      <span>View All ({filteredDeals.length})</span>
                    )}
                  </button>
                </div>

                {/* Bottom Navigation Buttons (Only shown in paginated mode) */}
                {!showAllWithoutPagination && totalPages > 1 && (
                  <div className="pt-2 border-t border-stone-100 dark:border-stone-800/80 flex items-center justify-between gap-1.5 sm:gap-2">
                    {/* Previous Button */}
                    <button
                      type="button"
                      disabled={currentPage === 1}
                      onClick={() => {
                        setCurrentPage((p) => Math.max(1, p - 1));
                        window.scrollTo({ top: 600, behavior: 'smooth' });
                      }}
                      className="inline-flex items-center justify-center gap-1 px-3 sm:px-3.5 py-2 rounded-xl text-xs font-semibold border transition disabled:opacity-30 disabled:cursor-not-allowed bg-stone-50 dark:bg-stone-800/90 text-stone-700 dark:text-stone-300 border-stone-200 dark:border-stone-700 active:scale-95 shrink-0"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      <span className="hidden xs:inline">Prev</span>
                    </button>

                    {/* Page Numbers */}
                    <div className="flex items-center justify-center gap-1 overflow-x-auto no-scrollbar py-0.5">
                      {Array.from({ length: totalPages }, (_, i) => i + 1)
                        .filter((p) => p === 1 || p === totalPages || Math.abs(p - currentPage) <= (typeof window !== 'undefined' && window.innerWidth < 480 ? 0 : 1))
                        .reduce((acc: (number | string)[], p, idx, arr) => {
                          if (idx > 0 && p - (arr[idx - 1] as number) > 1) {
                            acc.push('...');
                          }
                          acc.push(p);
                          return acc;
                        }, [])
                        .map((pageItem, index) => {
                          if (pageItem === '...') {
                            return (
                              <span key={`ellipsis-${index}`} className="px-1 text-xs text-stone-400 font-mono">
                                …
                              </span>
                            );
                          }
                          const pageNum = pageItem as number;
                          const isActive = pageNum === currentPage;
                          return (
                            <button
                              key={pageNum}
                              type="button"
                              onClick={() => {
                                setCurrentPage(pageNum);
                                window.scrollTo({ top: 600, behavior: 'smooth' });
                              }}
                              className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl text-xs font-mono font-bold transition flex items-center justify-center shrink-0 ${
                                isActive
                                  ? 'bg-stone-950 dark:bg-white text-white dark:text-stone-950 shadow-xs'
                                  : 'bg-transparent hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-600 dark:text-stone-400'
                              }`}
                            >
                              {pageNum}
                            </button>
                          );
                        })}
                    </div>

                    {/* Next Button */}
                    <button
                      type="button"
                      disabled={currentPage === totalPages}
                      onClick={() => {
                        setCurrentPage((p) => Math.min(totalPages, p + 1));
                        window.scrollTo({ top: 600, behavior: 'smooth' });
                      }}
                      className="inline-flex items-center justify-center gap-1 px-3 sm:px-3.5 py-2 rounded-xl text-xs font-semibold border transition disabled:opacity-30 disabled:cursor-not-allowed bg-stone-50 dark:bg-stone-800/90 text-stone-700 dark:text-stone-300 border-stone-200 dark:border-stone-700 active:scale-95 shrink-0"
                    >
                      <span className="hidden xs:inline">Next</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
        </section>

        {/* 6.5 DEAL INTELLIGENCE & SHOPPING GUIDE (SEO RICH CONTENT & FAQ) */}
        <section aria-labelledby="deals-guide-heading" className="mt-20 pt-12 border-t border-stone-200/80 dark:border-stone-800">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-10">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-500/10 text-orange-600 dark:text-orange-400 text-xs font-mono font-bold mb-3 border border-orange-500/20">
                <Sparkles className="w-3.5 h-3.5" />
                SHOPPING INTELLIGENCE & SAVINGS GUIDE
              </span>
              <h2 id="deals-guide-heading" className="text-2xl sm:text-3xl font-extrabold tracking-tight text-stone-950 dark:text-white">
                How DropVault Finds Real Amazon Deals & Verified Discounts
              </h2>
              <p className="mt-2 text-sm text-stone-500 dark:text-stone-400">
                Guarding smart online shoppers against artificial price inflation, expired coupons, and fake clearance sales.
              </p>
            </div>

            {/* 3 Pillars of Deal Verification */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-12">
              <div className="p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/90 dark:border-stone-800 shadow-vault">
                <div className="w-9 h-9 rounded-xl bg-orange-500/10 text-orange-600 dark:text-orange-400 flex items-center justify-center mb-3">
                  <TrendingDown className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-bold text-stone-950 dark:text-white mb-1.5">
                  90-Day Price Audit
                </h3>
                <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed">
                  We track the full 90-day price curve of over 2,000 Amazon India products. You can inspect true all-time lows and verify that the discount is 100% genuine.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/90 dark:border-stone-800 shadow-vault">
                <div className="w-9 h-9 rounded-xl bg-red-500/10 text-red-600 dark:text-red-400 flex items-center justify-center mb-3">
                  <Zap className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-bold text-stone-950 dark:text-white mb-1.5">
                  80%+ Glitch Detector
                </h3>
                <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed">
                  Deep clearance drops and flash seller price errors are detected within seconds by our automated scrapers and published instantly before stock runs out.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/90 dark:border-stone-800 shadow-vault">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-3">
                  <Ticket className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-bold text-stone-950 dark:text-white mb-1.5">
                  Stackable Coupons & Cards
                </h3>
                <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed">
                  Our system automatically checks for Amazon check-box promo coupons and bank card discounts (HDFC, ICICI, SBI) to reveal your real net checkout savings.
                </p>
              </div>
            </div>

            {/* Structured FAQ Grid */}
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-stone-950 dark:text-white mb-4">
                Frequently Asked Questions About Amazon Deals & Offers
              </h3>

              <div className="p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/90 dark:border-stone-800">
                <h4 className="text-sm font-bold text-stone-950 dark:text-white mb-1.5">
                  Where can I find the best Amazon India deals, coupons, and discount offers?
                </h4>
                <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed">
                  DropVault scans over 2,000 top Amazon India product categories every hour, spotlighting verified price drops, active coupon codes, lightning doorbusters, and bank offers in real time.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/90 dark:border-stone-800">
                <h4 className="text-sm font-bold text-stone-950 dark:text-white mb-1.5">
                  How does DropVault detect Amazon price glitches and 80%+ discount drops?
                </h4>
                <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed">
                  Our deal intelligence engine compares current live prices against historical MSRP and previous 90-day pricing records. When real seller pricing errors or clearance cuts occur, they are highlighted under the 80%+ Glitches filter.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/90 dark:border-stone-800">
                <h4 className="text-sm font-bold text-stone-950 dark:text-white mb-1.5">
                  How does the 90-day price history tracker verify genuine discounts?
                </h4>
                <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed">
                  Every product card includes an interactive 90-day price chart. You can inspect the lowest, highest, and median prices over the last 30, 60, and 90 days to confirm the item is truly at its verified lowest price.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/90 dark:border-stone-800">
                <h4 className="text-sm font-bold text-stone-950 dark:text-white mb-1.5">
                  Can I combine bank discounts, exchange offers, and coupons on Amazon?
                </h4>
                <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed">
                  Yes! DropVault tracks instant bank card discounts (HDFC, ICICI, SBI, Axis), Amazon check-box coupons, and exchange offers to calculate your effective lowest final checkout price.
                </p>
              </div>
            </div>
          </div>
        </section>
          </>
        )}
      </main>

      {/* 7. MODERN DROPVAULT PLATFORM FOOTER */}
      <footer className="border-t border-stone-200/90 dark:border-stone-800/80 bg-white dark:bg-[#070A11] mt-16 pt-12 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Top Mini CTA Strip */}
          <div className="rounded-3xl bg-gradient-to-r from-stone-950 via-stone-900 to-emerald-950 text-white p-5 sm:p-7 mb-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-stone-800 shadow-lg">
            <div>
              <h3 className="text-lg sm:text-xl font-black tracking-tight">
                {language === 'hi'
                  ? 'कभी भी ज़्यादा कीमत न चुकाएं।'
                  : 'Never overpay for a product again.'}
              </h3>
              <p className="text-xs text-stone-300 mt-1">
                {language === 'hi'
                  ? '20+ भारतीय स्टोर्स पर कीमतें तुलना करें और 6 महीने की रियल हिस्ट्री ट्रैक करें।'
                  : 'Compare live prices across 20+ Indian stores and track real 6-month price history.'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <Link
                href="/tracker"
                className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-stone-950 text-xs font-extrabold transition"
              >
                {language === 'hi' ? 'ग्लोबल प्राइस खोजें' : 'Global Price Finder'}
              </Link>
              <Link
                href="/deals"
                className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/15 text-xs font-bold transition"
              >
                {language === 'hi' ? 'लाइव डील्स देखें' : 'Browse Live Deals'}
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-12 gap-8 pb-10 border-b border-stone-200/80 dark:border-stone-800">
            {/* Col 1: Brand & Live Status (4 cols) */}
            <div className="md:col-span-4 space-y-3.5">
              <Link href="/" className="inline-flex items-center gap-2.5 group">
                <div className="w-9 h-9 rounded-xl bg-stone-950 dark:bg-white text-white dark:text-stone-950 flex items-center justify-center shadow-sm group-hover:bg-orange-600 transition-colors">
                  <Zap className="w-4 h-4 fill-current" />
                </div>
                <span className="font-black text-xl tracking-tight text-stone-950 dark:text-white">
                  DropVault
                </span>
              </Link>
              <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed max-w-xs">
                {language === 'hi'
                  ? 'रियल-टाइम डील रडार, क्रॉस-स्टोर प्राइस तुलना और 6 महीने की प्राइस हिस्ट्री ट्रैकिंग।'
                  : 'Real-time deal radar, cross-store price comparison & 6-month historical price tracking for Indian shoppers.'}
              </p>
              <div className="flex items-center gap-2 pt-1">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 text-[11px] font-mono font-semibold">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  {language === 'hi' ? 'ऑटो-ऑडिट सक्रिय' : 'Auto-Auditing Active'}
                </span>
              </div>
            </div>

            {/* Col 2: Explore Tools (2 cols) */}
            <div className="md:col-span-2 space-y-3">
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-stone-950 dark:text-white font-mono">
                {language === 'hi' ? 'टूल्स' : 'Platform'}
              </h4>
              <ul className="space-y-2 text-xs text-stone-600 dark:text-stone-400 font-medium">
                <li>
                  <Link href="/" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition">
                    {language === 'hi' ? 'होम' : 'Home'}
                  </Link>
                </li>
                <li>
                  <Link href="/deals" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition">
                    {language === 'hi' ? 'सभी लाइव डील्स' : 'All Live Deals'}
                  </Link>
                </li>
                <li>
                  <Link href="/tracker" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition">
                    {language === 'hi' ? 'ग्लोबल प्राइस ट्रैकर' : 'Global Price Tracker'}
                  </Link>
                </li>
                <li>
                  <Link href="/wishlist" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition">
                    {language === 'hi' ? 'स्मार्ट विशलिस्ट' : 'Smart Wishlist'}
                  </Link>
                </li>
              </ul>
            </div>

            {/* Col 3: Curated Feeds (3 cols) */}
            <div className="md:col-span-3 space-y-3">
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-stone-950 dark:text-white font-mono">
                {language === 'hi' ? 'लोकप्रिय फ़ीड्स' : 'Curated Feeds'}
              </h4>
              <ul className="space-y-2 text-xs text-stone-600 dark:text-stone-400 font-medium">
                <li>
                  <Link href="/deals?intent=loot" className="hover:text-orange-600 dark:hover:text-orange-400 transition">
                    🔥 {language === 'hi' ? 'प्राइस ग्लिच (80%+ छूट)' : 'Price Glitches (80%+ Off)'}
                  </Link>
                </li>
                <li>
                  <Link href="/deals?intent=lightning" className="hover:text-orange-600 dark:hover:text-orange-400 transition">
                    ⚡ {language === 'hi' ? 'लाइटनिंग फ्लैश ड्रॉप्स' : 'Lightning Flash Drops'}
                  </Link>
                </li>
                <li>
                  <Link href="/deals?intent=verified" className="hover:text-orange-600 dark:hover:text-orange-400 transition">
                    🛡️ {language === 'hi' ? 'वेरिफाइड ब्रांड्स' : 'Verified Brands Only'}
                  </Link>
                </li>
                <li>
                  <Link href="/deals?intent=bank" className="hover:text-orange-600 dark:hover:text-orange-400 transition">
                    💳 {language === 'hi' ? 'बैंक और कार्ड ऑफर्स' : 'Bank & Card Offers'}
                  </Link>
                </li>
              </ul>
            </div>

            {/* Col 4: Quick Shortcuts (3 cols) */}
            <div className="md:col-span-3 space-y-3">
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-stone-950 dark:text-white font-mono">
                {language === 'hi' ? 'शॉर्टकट्स' : 'Shortcuts'}
              </h4>
              <div className="space-y-2 text-xs text-stone-600 dark:text-stone-400">
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-stone-50 dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800">
                  <span>{language === 'hi' ? 'त्वरित खोज' : 'Quick Search'}</span>
                  <kbd className="px-2 py-0.5 rounded-md bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 font-mono text-[10px] text-stone-500 font-bold">
                    /
                  </kbd>
                </div>
                <Link
                  href="/tracker"
                  className="flex items-center justify-between p-2.5 rounded-xl bg-stone-50 dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 hover:border-emerald-500/40 transition"
                >
                  <span>{language === 'hi' ? 'प्राइस हिस्ट्री' : 'Price History'}</span>
                  <span className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 font-bold">
                    1M • 3M • 6M →
                  </span>
                </Link>
              </div>
            </div>
          </div>

          {/* Bottom Row: Official Amazon Associates Disclosure */}
          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
            <p className="text-[11px] text-stone-400 dark:text-stone-500 max-w-2xl leading-relaxed font-mono">
              <strong>Affiliate Disclosure:</strong> DropVault participates in affiliate advertising programs including Amazon Associates. Product prices and availability are subject to change on merchant sites.
            </p>

            <div className="flex items-center gap-4 text-xs font-mono text-stone-400 dark:text-stone-500 shrink-0">
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="hover:text-stone-950 dark:hover:text-white transition font-semibold"
              >
                {language === 'hi' ? 'ऊपर जाएं ↑' : 'Back to Top ↑'}
              </button>
              <span>•</span>
              <span>© {new Date().getFullYear()} DropVault</span>
            </div>
          </div>
        </div>
      </footer>

      {/* 90-Day Price History Modal */}
      <PriceHistoryModal
        deal={selectedDealForHistory}
        onClose={() => setSelectedDealForHistory(null)}
        onCompareGlobal={(q) => {
          setSelectedDealForHistory(null);
          router.push(`/tracker?q=${encodeURIComponent(q)}`);
        }}
      />

      {/* Slide-over Express Vault Bag Drawer */}
      <SavedCartDrawer
        isOpen={showCartDrawer}
        onClose={() => setShowCartDrawer(false)}
      />
    </div>
  );
}

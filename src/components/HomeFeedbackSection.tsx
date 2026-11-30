'use client';

import React from 'react';
import { CheckCircle2, Quote, Star } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

interface FeedbackItem {
  id: string;
  name: string;
  initials: string;
  avatarBg: string;
  cityEn: string;
  cityHi: string;
  tagEn: string;
  tagHi: string;
  featureUsedEn: string;
  featureUsedHi: string;
  quoteEn: string;
  quoteHi: string;
}

const FEEDBACKS: FeedbackItem[] = [
  {
    id: 'fb-1',
    name: 'Aarav Mehta',
    initials: 'AM',
    avatarBg: 'from-emerald-500 to-teal-600',
    cityEn: 'Bengaluru',
    cityHi: 'बेंगलुरु',
    tagEn: 'Saved ₹4,200',
    tagHi: '₹4,200 बचाए',
    featureUsedEn: 'Global Price Tracker',
    featureUsedHi: 'ग्लोबल प्राइस ट्रैकर',
    quoteEn:
      'Searched for Sony WH-1000XM5 here and immediately saw Croma was ₹4,200 cheaper than Amazon that evening. The cross-store comparison is super clean and fast.',
    quoteHi:
      'मैंने यहाँ Sony WH-1000XM5 खोजा और तुरंत दिखा कि उस शाम Croma पर यह Amazon से ₹4,200 सस्ता था। क्रॉस-स्टोर तुलना बहुत तेज़ और साफ़ है।',
  },
  {
    id: 'fb-2',
    name: 'Priya Nair',
    initials: 'PN',
    avatarBg: 'from-orange-500 to-amber-500',
    cityEn: 'Mumbai',
    cityHi: 'मुंबई',
    tagEn: '3M Low Verified',
    tagHi: '3M सबसे कम कीमत',
    featureUsedEn: 'Price History 3M',
    featureUsedHi: '3M प्राइस हिस्ट्री',
    quoteEn:
      'The "Should you buy this now?" meter stopped me from overpaying during a fake sale. I set a price drop alert and grabbed my air fryer at its real 3-month low.',
    quoteHi:
      '"क्या अभी खरीदना चाहिए?" मीटर ने मुझे नकली सेल में ज़्यादा पैसे देने से बचा लिया। मैंने अलर्ट सेट किया और एयर फ्रायर 3 महीने की सबसे कम कीमत पर खरीदा।',
  },
  {
    id: 'fb-3',
    name: 'Rohan Kulkarni',
    initials: 'RK',
    avatarBg: 'from-sky-500 to-indigo-600',
    cityEn: 'Pune',
    cityHi: 'पुणे',
    tagEn: 'Saved ₹1,850',
    tagHi: '₹1,850 बचाए',
    featureUsedEn: 'Card Offer Calculator',
    featureUsedHi: 'बैंक ऑफर कीमत',
    quoteEn:
      'Love how it shows the effective price after bank card discounts instead of just inflated MRPs. Bought a Mokobara backpack for almost half the usual price.',
    quoteHi:
      'बैंक कार्ड डिस्काउंट के बाद की असली कीमत दिखना बहुत अच्छा लगा। मैंने Mokobara बैकपैक लगभग आधी कीमत पर खरीदा।',
  },
  {
    id: 'fb-4',
    name: 'Sneha Verma',
    initials: 'SV',
    avatarBg: 'from-rose-500 to-pink-600',
    cityEn: 'Delhi NCR',
    cityHi: 'दिल्ली NCR',
    tagEn: 'Wishlist Hit',
    tagHi: 'विशलिस्ट अलर्ट',
    featureUsedEn: 'Smart Wishlist',
    featureUsedHi: 'स्मार्ट विशलिस्ट',
    quoteEn:
      'I pasted an Amazon link for a skincare combo that wasn’t even on the deals page, set my target price, and tracked it effortlessly until it dropped.',
    quoteHi:
      'मैंने एक स्किनकेयर कॉम्बो का Amazon लिंक पेस्ट किया जो डील्स पेज पर नहीं था, टारगेट कीमत सेट की और कीमत गिरने तक आसानी से ट्रैक किया।',
  },
  {
    id: 'fb-5',
    name: 'Karthik Reddy',
    initials: 'KR',
    avatarBg: 'from-violet-500 to-purple-600',
    cityEn: 'Hyderabad',
    cityHi: 'हैदराबाद',
    tagEn: 'Caught 82% Drop',
    tagHi: '82% छूट पकड़ी',
    featureUsedEn: 'Glitch & Flash Radar',
    featureUsedHi: 'ग्लिच और फ्लैश रडार',
    quoteEn:
      'The category containers make browsing effortless. Found a crazy 82% off deal on boat earbuds in the Audio section before it went out of stock.',
    quoteHi:
      'कैटेगरी कंटेनर्स से ब्राउज़ करना बहुत आसान है। स्टॉक खत्म होने से पहले ही ऑडियो सेक्शन में boAt ईयरबड्स पर 82% छूट मिल गई।',
  },
  {
    id: 'fb-6',
    name: 'Ananya Joshi',
    initials: 'AJ',
    avatarBg: 'from-teal-500 to-emerald-600',
    cityEn: 'Jaipur',
    cityHi: 'जयपुर',
    tagEn: 'Hindi UI',
    tagHi: 'हिंदी सपोर्ट',
    featureUsedEn: 'Bilingual Experience',
    featureUsedHi: 'हिंदी अनुभव',
    quoteEn:
      'My parents prefer checking prices in Hindi, and switching the entire site from the top bar takes one tap. Super thoughtful and clean design!',
    quoteHi:
      'मेरे माता-पिता हिंदी में कीमतें देखना पसंद करते हैं, और ऊपर के बार से एक टैप में पूरी साइट हिंदी में बदल जाती है। बहुत ही बढ़िया डिज़ाइन!',
  },
];

export function HomeFeedbackSection() {
  const { language } = useLanguage();

  return (
    <section aria-label="User Feedbacks" className="mb-14">
      {/* Editorial Section Header */}
      <div className="text-center max-w-2xl mx-auto mb-9">
        <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-stone-950 dark:text-white leading-tight">
          {language === 'hi' ? (
            <>
              भारत भर के{' '}
              <span className="bg-gradient-to-r from-emerald-600 via-teal-500 to-orange-500 dark:from-emerald-400 dark:via-teal-300 dark:to-orange-400 bg-clip-text text-transparent">
                स्मार्ट शॉपर्स
              </span>{' '}
              की पसंद
            </>
          ) : (
            <>
              Loved by{' '}
              <span className="bg-gradient-to-r from-emerald-600 via-teal-500 to-orange-500 dark:from-emerald-400 dark:via-teal-300 dark:to-orange-400 bg-clip-text text-transparent">
                Smart Shoppers
              </span>{' '}
              Across India
            </>
          )}
        </h2>
        <div className="w-16 h-1 rounded-full bg-gradient-to-r from-emerald-500 via-teal-400 to-orange-500 mx-auto mt-3" />
        <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 mt-3">
          {language === 'hi'
            ? 'DropVault के साथ टेक, फैशन और रोज़मर्रा के सामान पर बचत करने वाले यूज़र्स के अनुभव।'
            : 'Real stories from everyday buyers saving on tech, fashion & essentials with DropVault.'}
        </p>

        {/* Rating Summary Pill */}
        <div className="mt-4 inline-flex items-center gap-2.5 px-4 py-2 rounded-2xl bg-white dark:bg-stone-900 border border-emerald-500/25 shadow-sm">
          <div className="flex items-center gap-0.5 text-amber-500">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="w-3.5 h-3.5 fill-current" />
            ))}
          </div>
          <span className="text-xs font-mono font-black text-stone-950 dark:text-white">
            4.9 / 5
          </span>
          <span className="w-1 h-1 rounded-full bg-emerald-400" />
          <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
            {language === 'hi' ? 'वेरिफाइड शॉपर रिव्यूज़' : 'Verified Shopper Reviews'}
          </span>
        </div>
      </div>

      {/* 3-Column Bento Testimonial Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        {FEEDBACKS.map((fb) => (
          <article
            key={fb.id}
            className="relative overflow-hidden rounded-3xl bg-white dark:bg-stone-900/90 border border-stone-200/90 dark:border-stone-800 p-5 sm:p-6 shadow-vault hover:shadow-vault-hover hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between"
          >
            {/* Subtle decorative quote icon */}
            <Quote
              aria-hidden="true"
              className="w-10 h-10 text-emerald-500/[0.08] dark:text-emerald-400/[0.08] absolute top-4 right-5 pointer-events-none"
            />

            <div>
              {/* Top Row: Stars + Savings Tag */}
              <div className="flex items-center justify-between gap-2 mb-3.5">
                <div className="flex items-center gap-0.5 text-amber-500">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-current" />
                  ))}
                </div>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>{language === 'hi' ? fb.tagHi : fb.tagEn}</span>
                </span>
              </div>

              {/* Review Quote */}
              <p className="text-xs sm:text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
                &ldquo;{language === 'hi' ? fb.quoteHi : fb.quoteEn}&rdquo;
              </p>
            </div>

            {/* Author Footer */}
            <div className="mt-5 pt-4 border-t border-stone-100 dark:border-stone-800/80 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className={`w-9 h-9 rounded-full bg-gradient-to-br ${fb.avatarBg} text-white font-mono font-bold text-xs flex items-center justify-center shrink-0 shadow-xs`}
                >
                  {fb.initials}
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-extrabold text-stone-950 dark:text-white truncate">
                    {fb.name}
                  </div>
                  <div className="text-[11px] text-stone-500 dark:text-stone-400 truncate">
                    {language === 'hi' ? fb.cityHi : fb.cityEn}
                  </div>
                </div>
              </div>

              <span className="text-[10px] font-mono font-semibold px-2 py-1 rounded-lg bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 shrink-0">
                {language === 'hi' ? fb.featureUsedHi : fb.featureUsedEn}
              </span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

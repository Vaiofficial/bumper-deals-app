'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronDown, Globe } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

interface FaqItem {
  id: string;
  questionEn: string;
  questionHi: string;
  answerEn: string;
  answerHi: string;
}

const FAQS: FaqItem[] = [
  {
    id: 'faq-1',
    questionEn: 'How does the Global Lowest Price Finder work for unlisted products?',
    questionHi: 'जो प्रोडक्ट साइट पर नहीं हैं, उनके लिए ग्लोबल सबसे कम कीमत कैसे काम करती है?',
    answerEn:
      'Open the Global Price page and search any product name, Amazon ASIN, or store URL. DropVault scans 20+ Indian stores (Amazon India, Flipkart, Croma, Reliance Digital, Snapdeal, Tata CLiQ, and more) in real time and ranks every matching offer from lowest to highest price.',
    answerHi:
      'ग्लोबल प्राइस पेज खोलें और किसी भी प्रोडक्ट का नाम, Amazon ASIN या स्टोर URL सर्च करें। DropVault रियल-टाइम में 20+ भारतीय स्टोर्स (Amazon, Flipkart, Croma, Reliance Digital आदि) को स्कैन करके सबसे सस्ते ऑफर से सबसे महंगे तक क्रम में दिखाता है।',
  },
  {
    id: 'faq-2',
    questionEn: 'How does 1M / 3M / 6M Price History & "Should you buy this now?" work?',
    questionHi: '1M / 3M / 6M प्राइस हिस्ट्री और "क्या अभी खरीदना चाहिए?" कैसे काम करता है?',
    answerEn:
      'Once you track a product, DropVault records live price snapshots over time and lets you inspect 1-month, 3-month (default), and 6-month Highest, Average, and Lowest prices. The buy-timing meter compares the current price against the selected range so you never fall for fake MRP inflation.',
    answerHi:
      'प्रोडक्ट ट्रैक करने पर DropVault समय के साथ लाइव प्राइस स्नैपशॉट सेव करता है और 1 महीने, 3 महीने (डिफ़ॉल्ट) व 6 महीने का अधिकतम, औसत और न्यूनतम मूल्य दिखाता है। बाय-टाइमिंग मीटर मौजूदा कीमत की तुलना रेंज से करके बताता है कि अभी खरीदना सही है या इंतज़ार करना।',
  },
  {
    id: 'faq-3',
    questionEn: 'How are Effective Prices with Bank & Card Offers calculated?',
    questionHi: 'बैंक और कार्ड ऑफर्स के साथ प्रभावी कीमत (Effective Price) कैसे निकलती है?',
    answerEn:
      'In addition to the listed discount, DropVault evaluates eligible instant bank card discounts and cashback promotions (such as HDFC, ICICI, SBI, and Amazon Pay ICICI offers) to show the net effective price you actually pay at checkout.',
    answerHi:
      'लिस्टेड डिस्काउंट के अलावा, DropVault योग्य इंस्टेंट बैंक कार्ड डिस्काउंट और कैशबैक ऑफर्स (जैसे HDFC, ICICI, SBI, Amazon Pay ICICI) को जोड़कर आपकी असली नेट कीमत दिखाता है।',
  },
  {
    id: 'faq-4',
    questionEn: 'How do I set Price Drop Alerts or use the Smart Wishlist?',
    questionHi: 'प्राइस ड्रॉप अलर्ट कैसे सेट करें या स्मार्ट विशलिस्ट कैसे इस्तेमाल करें?',
    answerEn:
      'Inside the Global Price Tracker, click "Track History" on any search result and enter your target alert price—or paste any Amazon URL/ASIN directly in the Wishlist page. Whenever the tracked price drops to or below your target, it is highlighted as TARGET HIT.',
    answerHi:
      'ग्लोबल प्राइस ट्रैकर में किसी भी सर्च रिज़ल्ट पर "हिस्ट्री ट्रैक करें" दबाएं और अपनी टारगेट कीमत डालें — या विशलिस्ट पेज पर सीधे Amazon URL/ASIN पेस्ट करें। कीमत टारगेट तक गिरते ही TARGET HIT दिखेगा।',
  },
  {
    id: 'faq-5',
    questionEn: 'What are 80%+ Price Glitches and how often are deals updated?',
    questionHi: '80%+ प्राइस ग्लिच क्या होते हैं और डील्स कितनी बार अपडेट होती हैं?',
    answerEn:
      'Price glitches occur when sellers accidentally list steep markdowns or sudden flash drops (80%+ off). Our automated scanner audits deals continuously and filters out fake-MRP spam so only genuine, high-value drops appear in the Deals feed.',
    answerHi:
      'प्राइस ग्लिच तब होते हैं जब सेलर गलती से या फ्लैश सेल में 80%+ तक भारी छूट दे देते हैं। हमारा ऑटोमेटेड स्कैनर लगातार डील्स चेक करता है और नकली MRP वाले स्पैम को हटाकर सिर्फ असली डील्स दिखाता है।',
  },
  {
    id: 'faq-6',
    questionEn: 'Is DropVault free to use?',
    questionHi: 'क्या DropVault का उपयोग करना मुफ़्त है?',
    answerEn:
      'Yes! Searching global prices, inspecting 6-month price histories, tracking products, and browsing all curated deals are 100% free with no account required.',
    answerHi:
      'हाँ! ग्लोबल कीमतें खोजना, 6 महीने की प्राइस हिस्ट्री देखना, प्रोडक्ट ट्रैक करना और सभी डील्स ब्राउज़ करना 100% मुफ़्त है और इसके लिए किसी अकाउंट की ज़रूरत नहीं है।',
  },
];

export function HomeFaqSection() {
  const { language } = useLanguage();
  const [openId, setOpenId] = useState<string | null>('faq-1');

  return (
    <section aria-label="Frequently Asked Questions" className="mb-14">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Editorial Column */}
        <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-4">
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-stone-950 dark:text-white leading-[1.12]">
            {language === 'hi' ? (
              <>
                सवाल हैं?{' '}
                <span className="bg-gradient-to-r from-emerald-600 via-teal-500 to-orange-500 dark:from-emerald-400 dark:via-teal-300 dark:to-orange-400 bg-clip-text text-transparent">
                  हमारे पास जवाब हैं।
                </span>
              </>
            ) : (
              <>
                Got Questions?{' '}
                <span className="bg-gradient-to-r from-emerald-600 via-teal-500 to-orange-500 dark:from-emerald-400 dark:via-teal-300 dark:to-orange-400 bg-clip-text text-transparent">
                  We Have Answers.
                </span>
              </>
            )}
          </h2>
          <div className="w-16 h-1 rounded-full bg-gradient-to-r from-emerald-500 via-teal-400 to-orange-500" />
          <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 leading-relaxed max-w-md">
            {language === 'hi'
              ? 'DropVault की प्राइस ट्रैकिंग, बैंक ऑफर्स और अलर्ट्स के बारे में सब कुछ जानें।'
              : 'Everything you need to know about cross-store price tracking, 6-month histories & real-time alerts.'}
          </p>

          {/* Modern Quick Action Card */}
          <div className="rounded-3xl bg-gradient-to-br from-emerald-950 via-stone-900 to-stone-950 text-white p-5 border border-emerald-800/40 shadow-lg">
            <div className="flex items-center gap-2 text-xs font-mono font-bold text-emerald-400 mb-1.5">
              <Globe className="w-4 h-4" />
              <span>{language === 'hi' ? 'लाइव टेस्ट करें' : 'TRY IT LIVE'}</span>
            </div>
            <p className="text-xs text-stone-300 leading-relaxed mb-3.5">
              {language === 'hi'
                ? 'किसी भी प्रोडक्ट का नाम या लिंक डालकर तुरंत 20+ स्टोर्स पर सबसे कम कीमत देखें।'
                : 'Search any product across 20+ stores and inspect its real price history in seconds.'}
            </p>
            <Link
              href="/tracker"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-stone-950 text-xs font-extrabold transition"
            >
              <span>{language === 'hi' ? 'ग्लोबल प्राइस खोलें' : 'Open Global Price'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Right Numbered Accordion Column */}
        <div className="lg:col-span-7 space-y-3">
          {FAQS.map((item, idx) => {
            const isOpen = openId === item.id;
            const num = String(idx + 1).padStart(2, '0');
            return (
              <div
                key={item.id}
                className={`rounded-2xl border transition-all duration-200 ${
                  isOpen
                    ? 'bg-white dark:bg-stone-900 border-emerald-500/40 shadow-vault'
                    : 'bg-white/80 dark:bg-stone-900/60 border-stone-200/90 dark:border-stone-800 hover:border-stone-300 dark:hover:border-stone-700'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  aria-expanded={isOpen}
                  className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`text-xs font-mono font-extrabold px-2 py-0.5 rounded-lg shrink-0 ${
                        isOpen
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                          : 'bg-stone-100 dark:bg-stone-800 text-stone-400'
                      }`}
                    >
                      {num}
                    </span>
                    <span className="font-bold text-xs sm:text-sm text-stone-950 dark:text-white">
                      {language === 'hi' ? item.questionHi : item.questionEn}
                    </span>
                  </div>
                  <span
                    className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-200 ${
                      isOpen
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 rotate-180'
                        : 'bg-stone-100 dark:bg-stone-800 text-stone-500'
                    }`}
                  >
                    <ChevronDown className="w-4 h-4" />
                  </span>
                </button>

                {isOpen && (
                  <div className="px-5 pb-4 pt-3 text-xs sm:text-sm text-stone-600 dark:text-stone-300 leading-relaxed border-t border-stone-100 dark:border-stone-800/70">
                    {language === 'hi' ? item.answerHi : item.answerEn}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

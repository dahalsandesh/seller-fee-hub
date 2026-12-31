import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { PLATFORMS } from '../data/platforms.js';
import FeeComparator from '../components/FeeComparator.jsx';

const formatRate = (p) => {
  if (p.minFeeFloor) return `${p.percent}% ($${p.minFeeFloor.toFixed(2)} min)`;
  if (p.minFeeSaleThreshold) return `${p.percent}% ($${p.minFeeFlat.toFixed(2)} under $${p.minFeeSaleThreshold})`;
  return `${p.percent}% + $${p.fixed.toFixed(2)}`;
};

const FAQS = [
  {
    q: 'Which marketplace has the lowest selling fees?',
    a: 'Direct payment processors (Shopify Basic, Stripe, Square at 2.9% + $0.30) charge the lowest per-order fee, though they do not bring built-in marketplace search traffic. Among marketplaces, TikTok Shop (~6%) and Depop (3.3% + $0.45 US processing) are lowest, while Poshmark (20% over $15) and Amazon (~15% referral) charge more for buyer reach.',
  },
  {
    q: 'How does reverse pricing ("What should I charge?") work?',
    a: 'It solves the algebraic break-even equation (Target Profit + Item Cost + Shipping + Fixed Fee) ÷ (1 − Percentage Fee − Ad Fee), so your marketplace commission never unexpectedly eats into your target profit.',
  },
  {
    q: 'Do marketplace fees apply to shipping charged to the buyer?',
    a: 'Yes, most US marketplaces including eBay, Etsy, Mercari, and Amazon apply their percentage fee to the total order amount (item price + shipping charged to buyer). Expand "Extra: buyer shipping or ad fee" to include it.',
  },
  {
    q: 'Are exact category exceptions and tax included?',
    a: 'This tool models standard US seller fee rates for quick side-by-side planning. Specialized categories (e.g., sneakers, jewelry, FBA fulfillment, or international currency conversion) vary slightly.',
  },
];

export default function Home({ platform = null }) {
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    document.title = platform
      ? `${platform.name} Fee & Profit Calculator — Compare vs All Marketplaces`
      : 'SellerFee Hub — Side-by-Side Etsy, eBay, Shopify, Stripe & PayPal Fee Calculator';
    const id = 'sfh-faq-jsonld';
    let el = document.getElementById(id);
    if (!el) {
      el = document.createElement('script');
      el.type = 'application/ld+json';
      el.id = id;
      document.head.appendChild(el);
    }
    el.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: FAQS.map(({ q, a }) => ({
        '@type': 'Question',
        name: q,
        acceptedAnswer: { '@type': 'Answer', text: a },
      })),
    });
    return () => {
      const node = document.getElementById(id);
      if (node) node.remove();
    };
  }, [platform]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-4xl">
          {platform ? `${platform.name} Fee & Profit Calculator` : 'Compare Seller Fees & Net Profit Side-by-Side'}
        </h1>
        <p className="mt-1.5 max-w-3xl text-sm text-slate-600">
          {platform
            ? `${platform.breakdown}. Drag the sliders to see how ${platform.name} compares live against 11 other marketplaces.`
            : 'Drag the price, cost, shipping, and ad sliders to see your exact net profit — or switch to reverse mode to find the right listing price instantly.'}
        </p>
      </div>

      <FeeComparator focusPlatform={platform} />

      {platform && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 text-xs text-slate-600 shadow-sm">
          <h2 className="text-base font-bold text-slate-900">About {platform.name} Fees ({platform.region})</h2>
          <p className="mt-2"><strong>Standard Formula:</strong> {platform.breakdown}.</p>
          <p className="mt-1"><strong>Good to know:</strong> {platform.notes}</p>
        </section>
      )}

      <section className="space-y-3">
        <h2 className="text-base font-bold text-slate-900">Platform Calculators</h2>
        <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4">
          {PLATFORMS.map((p) => (
            <Link key={p.id} to={`/${p.slug}`} className="rounded-xl border border-slate-200 bg-white p-3.5 text-xs hover:border-emerald-500">
              <div className="font-bold text-slate-900">{p.name}</div>
              <div className="mt-0.5 font-mono text-[11px] text-slate-500">{formatRate(p)}</div>
            </Link>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-bold text-slate-900">Seller Fee FAQ</h2>
        <div className="mt-4 divide-y divide-slate-100">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q} className="py-3 first:pt-0 last:pb-0">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  className="flex w-full items-center justify-between gap-4 text-left text-sm font-semibold text-slate-900"
                  aria-expanded={isOpen}
                >
                  <span>{item.q}</span>
                  <ChevronDown size={15} className={`shrink-0 text-slate-500 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                </button>
                {isOpen && <p className="mt-2 text-xs leading-relaxed text-slate-600">{item.a}</p>}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PLATFORMS } from '../data/platforms.js';
import FeeComparator from '../components/FeeComparator.jsx';

export default function Home({ platform = null }) {
  useEffect(() => {
    document.title = platform
      ? `${platform.name} Fee & Profit Calculator — Compare vs All Marketplaces`
      : 'SellerFee Hub — Side-by-Side Etsy, eBay, Shopify, Stripe & PayPal Fee Calculator';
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
              <div className="mt-0.5 font-mono text-[11px] text-slate-500">{p.percent}% + ${p.fixed.toFixed(2)}</div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

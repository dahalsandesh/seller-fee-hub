import React, { useMemo, useState } from 'react';
import { ChevronDown, Coffee, Shirt, Sparkles, Tag } from 'lucide-react';
import { PLATFORMS, computeFees, solveListingPrice } from '../data/platforms.js';

const fmt = (n) => `$${Number(n || 0).toFixed(2)}`;

const BRAND_BADGES = {
  etsy: ['E', 'bg-orange-500 text-white'],
  ebay: ['eB', 'bg-blue-600 text-white'],
  shopify: ['S', 'bg-emerald-600 text-white'],
  stripe: ['St', 'bg-indigo-600 text-white'],
  paypal: ['P', 'bg-sky-700 text-white'],
  square: ['Sq', 'bg-slate-900 text-white'],
  poshmark: ['Pm', 'bg-rose-700 text-white'],
  depop: ['D', 'bg-red-600 text-white'],
  mercari: ['M', 'bg-indigo-500 text-white'],
  tiktok: ['TT', 'bg-zinc-900 text-white'],
  stockx: ['SX', 'bg-emerald-700 text-white'],
  amazon: ['a', 'bg-amber-500 text-slate-950'],
};

const PRESETS = [
  { label: 'Mug', price: 24, cost: 6, ship: 5, Icon: Coffee },
  { label: 'T-Shirt', price: 35, cost: 11, ship: 4.5, Icon: Shirt },
  { label: 'Sneakers', price: 180, cost: 95, ship: 12, Icon: Tag },
  { label: 'Digital PDF', price: 12, cost: 0, ship: 0, Icon: Sparkles },
];

export default function FeeComparator({ focusPlatform = null }) {
  const [selectedId, setSelectedId] = useState(focusPlatform?.id || 'etsy');
  const [mode, setMode] = useState('forward');
  const [salePrice, setSalePrice] = useState(35);
  const [targetProfit, setTargetProfit] = useState(20);
  const [itemCost, setItemCost] = useState(11);
  const [shippingCost, setShippingCost] = useState(4.5);
  const [shippingCharged, setShippingCharged] = useState(0);
  const [adPct, setAdPct] = useState(0);
  const [showMore, setShowMore] = useState(false);

  const activePlatform = focusPlatform || PLATFORMS.find((p) => p.id === selectedId) || PLATFORMS[0];

  const rows = useMemo(
    () =>
      PLATFORMS.map((p) => ({
        platform: p,
        calc: computeFees(p, { salePrice, shippingCharged, itemCost, shippingCost, adPct }),
        neededPrice: solveListingPrice(p, { targetProfit, itemCost, shippingCost, adPct }),
      })).sort((a, b) => (mode === 'forward' ? b.calc.netProfit - a.calc.netProfit : a.neededPrice - b.neededPrice)),
    [salePrice, targetProfit, shippingCharged, itemCost, shippingCost, adPct, mode],
  );

  const current = rows.find((r) => r.platform.id === activePlatform.id) || rows[0];
  const gross = Math.max(0.01, current.calc.gross);
  const feeShare = Math.min(100, (current.calc.totalFees / gross) * 100);
  const costShare = Math.min(100 - feeShare, (current.calc.totalCost / gross) * 100);
  const profitShare = Math.max(0, 100 - feeShare - costShare);
  const maxProfit = Math.max(1, ...rows.map((r) => Math.max(0, r.calc.netProfit)));
  const [badgeText, badgeTone] = BRAND_BADGES[activePlatform.id] || [activePlatform.name[0], 'bg-slate-800 text-white'];

  return (
    <div className="space-y-8">
      {/* Quick try-it presets */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-1 text-xs font-semibold text-slate-500">Try an example:</span>
        {PRESETS.map(({ label, price, cost, ship, Icon }) => (
          <button
            key={label}
            type="button"
            onClick={() => { setMode('forward'); setSalePrice(price); setItemCost(cost); setShippingCost(ship); }}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:border-emerald-500 hover:bg-emerald-50 hover:text-emerald-800"
          >
            <Icon size={13} /> {label} (${price})
          </button>
        ))}
      </div>

      {/* Main Card */}
      <div className="grid gap-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-5">
          <div className="inline-flex w-full rounded-2xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setMode('forward')}
              className={`flex-1 rounded-xl py-2 text-xs font-semibold transition ${mode === 'forward' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'}`}
            >
              What do I keep?
            </button>
            <button
              type="button"
              onClick={() => setMode('reverse')}
              className={`flex-1 rounded-xl py-2 text-xs font-semibold transition ${mode === 'reverse' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'}`}
            >
              What should I charge?
            </button>
          </div>

          <div className="space-y-3">
            {mode === 'forward' ? (
              <label className="block">
                <span className="text-xs font-semibold text-slate-600">Selling price ($)</span>
                <input type="number" min="0" step="1" value={salePrice} onChange={(e) => setSalePrice(Number(e.target.value) || 0)} className="mt-1 h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-lg font-bold text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none" />
              </label>
            ) : (
              <label className="block">
                <span className="text-xs font-semibold text-slate-600">Profit you want ($)</span>
                <input type="number" min="0" step="1" value={targetProfit} onChange={(e) => setTargetProfit(Number(e.target.value) || 0)} className="mt-1 h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-lg font-bold text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none" />
              </label>
            )}

            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="text-xs font-semibold text-slate-600">What it cost you ($)</span>
                <input type="number" min="0" step="0.5" value={itemCost} onChange={(e) => setItemCost(Number(e.target.value) || 0)} className="mt-1 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-semibold focus:border-emerald-600 focus:bg-white focus:outline-none" />
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-slate-600">Shipping you pay ($)</span>
                <input type="number" min="0" step="0.5" value={shippingCost} onChange={(e) => setShippingCost(Number(e.target.value) || 0)} className="mt-1 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-semibold focus:border-emerald-600 focus:bg-white focus:outline-none" />
              </label>
            </div>
          </div>

          <div>
            <button type="button" onClick={() => setShowMore((v) => !v)} className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800">
              Extra: buyer shipping or ad fee <ChevronDown size={14} className={`transition ${showMore ? 'rotate-180' : ''}`} />
            </button>
            {showMore && (
              <div className="mt-3 grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs font-medium text-slate-600">Buyer shipping ($)</span>
                  <input type="number" min="0" step="0.5" value={shippingCharged} onChange={(e) => setShippingCharged(Number(e.target.value) || 0)} className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-sm" />
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-slate-600">Ad fee (%)</span>
                  <input type="number" min="0" max="40" step="0.5" value={adPct} onChange={(e) => setAdPct(Number(e.target.value) || 0)} className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-sm" />
                </label>
              </div>
            )}
          </div>
        </div>

        {/* Right: Friendly Visual Answer */}
        <div className="flex flex-col justify-between gap-6 rounded-2xl bg-slate-50 p-6 lg:col-span-7">
          <div className="flex items-start gap-3.5">
            <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-sm font-extrabold shadow-sm ${badgeTone}`}>
              {badgeText}
            </span>
            <div>
              <div className="text-xs font-semibold text-slate-500">
                {mode === 'forward' ? `${activePlatform.name} · You take home` : `${activePlatform.name} · Suggested price`}
              </div>
              <div className={`text-5xl font-extrabold tracking-tight tabular-nums ${mode === 'forward' && current.calc.netProfit < 0 ? 'text-rose-600' : 'text-emerald-700'}`}>
                {mode === 'forward' ? fmt(current.calc.netProfit) : fmt(current.neededPrice)}
              </div>
              <p className="mt-1.5 text-sm text-slate-600">
                {mode === 'forward'
                  ? `If a buyer pays ${fmt(current.calc.gross)}, ${activePlatform.name} takes ${fmt(current.calc.totalFees)} and your costs are ${fmt(current.calc.totalCost)}.`
                  : `Charge ${fmt(current.neededPrice)} so you still keep ${fmt(targetProfit)} after ${activePlatform.name} fees and costs.`}
              </p>
            </div>
          </div>

          {mode === 'forward' && (
            <div className="space-y-3">
              <div className="flex h-5 w-full overflow-hidden rounded-full bg-slate-200 p-0.5">
                <div style={{ width: `${profitShare}%` }} className="rounded-l-full bg-emerald-500 transition-all duration-300" />
                <div style={{ width: `${costShare}%` }} className="bg-slate-400 transition-all duration-300" />
                <div style={{ width: `${feeShare}%` }} className="rounded-r-full bg-rose-400 transition-all duration-300" />
              </div>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div className="rounded-xl bg-white p-2.5 text-center shadow-sm">
                  <div className="inline-flex items-center gap-1 text-slate-500"><span className="h-2 w-2 rounded-full bg-emerald-500" /> You keep</div>
                  <div className="mt-0.5 font-mono font-bold text-slate-900">{fmt(current.calc.netProfit)}</div>
                </div>
                <div className="rounded-xl bg-white p-2.5 text-center shadow-sm">
                  <div className="inline-flex items-center gap-1 text-slate-500"><span className="h-2 w-2 rounded-full bg-slate-400" /> Your cost</div>
                  <div className="mt-0.5 font-mono font-bold text-slate-900">{fmt(current.calc.totalCost)}</div>
                </div>
                <div className="rounded-xl bg-white p-2.5 text-center shadow-sm">
                  <div className="inline-flex items-center gap-1 text-slate-500"><span className="h-2 w-2 rounded-full bg-rose-400" /> App fee</div>
                  <div className="mt-0.5 font-mono font-bold text-rose-700">{fmt(current.calc.totalFees)}</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Platform Bars with Brand Monogram Badges */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-900">
            {mode === 'forward' ? 'Compare all 12 apps — ranked best to worst' : 'Lowest price needed on each app'}
          </h2>
          <span className="text-xs text-slate-500">Tap any app to inspect</span>
        </div>
        <div className="space-y-2">
          {rows.map(({ platform, calc, neededPrice }) => {
            const val = mode === 'forward' ? calc.netProfit : neededPrice;
            const barPct = mode === 'forward'
              ? Math.max(3, (Math.max(0, val) / maxProfit) * 100)
              : Math.max(10, (Math.min(neededPrice, 120) / Math.max(120, neededPrice)) * 100);
            const selected = platform.id === activePlatform.id;
            const [bTxt, bTone] = BRAND_BADGES[platform.id] || [platform.name[0], 'bg-slate-800 text-white'];
            return (
              <button
                key={platform.id}
                type="button"
                onClick={() => setSelectedId(platform.id)}
                className={`flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition ${
                  selected ? 'bg-slate-900 text-white shadow-sm' : 'hover:bg-slate-50'
                }`}
              >
                <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[10px] font-extrabold ${bTone}`}>
                  {bTxt}
                </span>
                <span className="w-24 shrink-0 text-xs font-bold sm:w-32">{platform.name}</span>
                <div className="hidden flex-1 sm:block">
                  <div className={`h-2.5 w-full overflow-hidden rounded-full ${selected ? 'bg-slate-700' : 'bg-slate-100'}`}>
                    <div
                      style={{ width: `${barPct}%` }}
                      className={`h-full rounded-full transition-all duration-300 ${
                        mode === 'forward' && val < 0 ? 'bg-rose-500' : selected ? 'bg-emerald-400' : 'bg-emerald-500'
                      }`}
                    />
                  </div>
                </div>
                <span className={`ml-auto w-20 text-right font-mono text-xs font-bold tabular-nums ${selected ? 'text-white' : val < 0 ? 'text-rose-600' : 'text-emerald-700'}`}>
                  {fmt(val)}
                </span>
                <span className={`hidden w-20 text-right text-[11px] sm:inline ${selected ? 'text-slate-300' : 'text-slate-400'}`}>
                  -{fmt(calc.totalFees)} fee
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

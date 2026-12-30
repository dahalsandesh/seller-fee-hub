import React, { useMemo, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { PLATFORMS, computeFees, solveListingPrice } from '../data/platforms.js';

const fmt = (n) => `$${Number(n || 0).toFixed(2)}`;

export default function FeeComparator({ focusPlatform = null }) {
  const [selectedId, setSelectedId] = useState(focusPlatform?.id || 'etsy');
  const [mode, setMode] = useState('forward'); // 'forward' | 'reverse'
  const [salePrice, setSalePrice] = useState(50);
  const [targetProfit, setTargetProfit] = useState(20);
  const [itemCost, setItemCost] = useState(15);
  const [shippingCost, setShippingCost] = useState(5);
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

  return (
    <div className="space-y-8">
      {/* Simple Calculator Card */}
      <div className="grid gap-6 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8 lg:grid-cols-12">
        {/* Left: 3 plain inputs */}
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
                <span className="text-xs font-semibold text-slate-600">You sell the item for ($)</span>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={salePrice}
                  onChange={(e) => setSalePrice(Number(e.target.value) || 0)}
                  className="mt-1 h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-lg font-bold text-slate-900 focus:border-slate-900 focus:bg-white focus:outline-none"
                />
              </label>
            ) : (
              <label className="block">
                <span className="text-xs font-semibold text-slate-600">Profit you want to keep ($)</span>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={targetProfit}
                  onChange={(e) => setTargetProfit(Number(e.target.value) || 0)}
                  className="mt-1 h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-lg font-bold text-slate-900 focus:border-slate-900 focus:bg-white focus:outline-none"
                />
              </label>
            )}

            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="text-xs font-semibold text-slate-600">Item cost ($)</span>
                <input
                  type="number"
                  min="0"
                  step="0.5"
                  value={itemCost}
                  onChange={(e) => setItemCost(Number(e.target.value) || 0)}
                  className="mt-1 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-semibold focus:border-slate-900 focus:bg-white focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-slate-600">Shipping you pay ($)</span>
                <input
                  type="number"
                  min="0"
                  step="0.5"
                  value={shippingCost}
                  onChange={(e) => setShippingCost(Number(e.target.value) || 0)}
                  className="mt-1 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-semibold focus:border-slate-900 focus:bg-white focus:outline-none"
                />
              </label>
            </div>
          </div>

          <div>
            <button
              type="button"
              onClick={() => setShowMore((v) => !v)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800"
            >
              Add buyer shipping or ad fee <ChevronDown size={14} className={`transition ${showMore ? 'rotate-180' : ''}`} />
            </button>
            {showMore && (
              <div className="mt-3 grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs font-medium text-slate-600">Buyer pays shipping ($)</span>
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

        {/* Right: Crystal-clear visual answer */}
        <div className="flex flex-col justify-between gap-6 rounded-2xl bg-slate-50 p-6 lg:col-span-7">
          <div>
            <div className="flex flex-wrap gap-1.5">
              {PLATFORMS.slice(0, 6).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedId(p.id)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                    activePlatform.id === p.id
                      ? 'bg-slate-900 text-white'
                      : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:text-slate-900'
                  }`}
                >
                  {p.name}
                </button>
              ))}
            </div>

            <div className="mt-6">
              <div className="text-xs font-semibold text-slate-500">
                {mode === 'forward' ? `After ${activePlatform.name} fees & costs, you keep` : `To keep ${fmt(targetProfit)} on ${activePlatform.name}, charge`}
              </div>
              <div className={`mt-1 text-5xl font-extrabold tracking-tight tabular-nums ${mode === 'forward' && current.calc.netProfit < 0 ? 'text-rose-600' : 'text-slate-900'}`}>
                {mode === 'forward' ? fmt(current.calc.netProfit) : fmt(current.neededPrice)}
              </div>
              <p className="mt-2 text-xs text-slate-500">{activePlatform.breakdown}</p>
            </div>
          </div>

          {mode === 'forward' && (
            <div className="space-y-2.5">
              <div className="flex h-4 w-full overflow-hidden rounded-full bg-slate-200">
                <div style={{ width: `${profitShare}%` }} className="bg-emerald-500 transition-all" title="Your profit" />
                <div style={{ width: `${costShare}%` }} className="bg-slate-400 transition-all" title="Your costs" />
                <div style={{ width: `${feeShare}%` }} className="bg-rose-400 transition-all" title="Platform fees" />
              </div>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                  <span className="text-slate-600">Profit: <strong className="text-slate-900">{fmt(current.calc.netProfit)}</strong></span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-400" />
                  <span className="text-slate-600">Costs: <strong className="text-slate-900">{fmt(current.calc.totalCost)}</strong></span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                  <span className="text-slate-600">Fees: <strong className="text-slate-900">{fmt(current.calc.totalFees)}</strong></span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Simple Visual Comparison Bars */}
      <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-7">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-900">
            {mode === 'forward' ? 'Where you keep the most profit' : 'Lowest price needed per platform'}
          </h2>
          <span className="text-xs text-slate-500">Click any row to inspect</span>
        </div>
        <div className="space-y-2.5">
          {rows.map(({ platform, calc, neededPrice }) => {
            const val = mode === 'forward' ? calc.netProfit : neededPrice;
            const barPct = mode === 'forward'
              ? Math.max(2, (Math.max(0, val) / maxProfit) * 100)
              : Math.max(8, (Math.min(neededPrice, 120) / Math.max(120, neededPrice)) * 100);
            const selected = platform.id === activePlatform.id;
            return (
              <button
                key={platform.id}
                type="button"
                onClick={() => setSelectedId(platform.id)}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition ${
                  selected ? 'bg-slate-900 text-white' : 'hover:bg-slate-50'
                }`}
              >
                <span className="w-28 shrink-0 text-xs font-semibold sm:w-36">{platform.name}</span>
                <div className="hidden flex-1 sm:block">
                  <div className={`h-2.5 w-full overflow-hidden rounded-full ${selected ? 'bg-slate-700' : 'bg-slate-100'}`}>
                    <div
                      style={{ width: `${barPct}%` }}
                      className={`h-full rounded-full transition-all ${
                        mode === 'forward' && val < 0 ? 'bg-rose-500' : selected ? 'bg-emerald-400' : 'bg-emerald-500'
                      }`}
                    />
                  </div>
                </div>
                <span className={`ml-auto w-24 text-right font-mono text-xs font-bold tabular-nums ${selected ? 'text-white' : val < 0 ? 'text-rose-600' : 'text-slate-900'}`}>
                  {fmt(val)}
                </span>
                <span className={`hidden w-20 text-right text-[11px] sm:inline ${selected ? 'text-slate-300' : 'text-slate-400'}`}>
                  {fmt(calc.totalFees)} fee
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PLATFORMS, computeFees, solveListingPrice } from '../data/platforms.js';

const fmt = (n) => `$${Number(n || 0).toFixed(2)}`;

export default function FeeComparator({ focusPlatform = null }) {
  const [mode, setMode] = useState('forward'); // 'forward' | 'reverse'
  const [salePrice, setSalePrice] = useState(45);
  const [targetProfit, setTargetProfit] = useState(20);
  const [shippingCharged, setShippingCharged] = useState(5);
  const [itemCost, setItemCost] = useState(14);
  const [shippingCost, setShippingCost] = useState(4.8);
  const [adPct, setAdPct] = useState(0);

  const rows = useMemo(() => {
    const list = focusPlatform
      ? [focusPlatform, ...PLATFORMS.filter((p) => p.id !== focusPlatform.id)]
      : PLATFORMS;
    return list
      .map((p) => ({
        platform: p,
        calc: computeFees(p, { salePrice, shippingCharged, itemCost, shippingCost, adPct }),
        neededPrice: solveListingPrice(p, { targetProfit, itemCost, shippingCost, adPct }),
      }))
      .sort((a, b) => (mode === 'forward' ? b.calc.netProfit - a.calc.netProfit : a.neededPrice - b.neededPrice));
  }, [focusPlatform, salePrice, targetProfit, shippingCharged, itemCost, shippingCost, adPct, mode]);

  const highlight = focusPlatform
    ? rows.find((r) => r.platform.id === focusPlatform.id) || rows[0]
    : rows[0];

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Interactive Sliders */}
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-5">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setMode('forward')}
              className={`rounded-xl py-2 text-xs font-bold transition ${mode === 'forward' ? 'bg-emerald-700 text-white' : 'border border-slate-200 bg-slate-50 text-slate-700'}`}
            >
              Price → Net Profit
            </button>
            <button
              type="button"
              onClick={() => setMode('reverse')}
              className={`rounded-xl py-2 text-xs font-bold transition ${mode === 'reverse' ? 'bg-emerald-700 text-white' : 'border border-slate-200 bg-slate-50 text-slate-700'}`}
            >
              Target Profit → Price
            </button>
          </div>

          {mode === 'forward' ? (
            <label className="block text-xs font-semibold text-slate-700">
              <div className="flex justify-between"><span>Item Sale Price</span><span className="font-mono text-emerald-700">{fmt(salePrice)}</span></div>
              <input type="range" min="1" max="500" step="1" value={salePrice} onChange={(e) => setSalePrice(Number(e.target.value))} className="mt-1.5 w-full accent-emerald-700" />
              <input type="number" min="0" step="0.01" value={salePrice} onChange={(e) => setSalePrice(Number(e.target.value) || 0)} className="mt-1.5 h-9 w-full rounded-lg border border-slate-200 px-3 font-mono text-sm" />
            </label>
          ) : (
            <label className="block text-xs font-semibold text-slate-700">
              <div className="flex justify-between"><span>Target Net Profit</span><span className="font-mono text-emerald-700">{fmt(targetProfit)}</span></div>
              <input type="range" min="1" max="250" step="1" value={targetProfit} onChange={(e) => setTargetProfit(Number(e.target.value))} className="mt-1.5 w-full accent-emerald-700" />
              <input type="number" min="0" step="0.01" value={targetProfit} onChange={(e) => setTargetProfit(Number(e.target.value) || 0)} className="mt-1.5 h-9 w-full rounded-lg border border-slate-200 px-3 font-mono text-sm" />
            </label>
          )}

          <div className="grid grid-cols-2 gap-3">
            {mode === 'forward' && (
              <label className="block text-xs font-semibold text-slate-700">
                Shipping Charged
                <input type="number" min="0" step="0.1" value={shippingCharged} onChange={(e) => setShippingCharged(Number(e.target.value) || 0)} className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-2.5 font-mono text-sm" />
              </label>
            )}
            <label className="block text-xs font-semibold text-slate-700">
              Item Cost (COGS)
              <input type="number" min="0" step="0.1" value={itemCost} onChange={(e) => setItemCost(Number(e.target.value) || 0)} className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-2.5 font-mono text-sm" />
            </label>
            <label className="block text-xs font-semibold text-slate-700">
              Actual Shipping Cost
              <input type="number" min="0" step="0.1" value={shippingCost} onChange={(e) => setShippingCost(Number(e.target.value) || 0)} className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-2.5 font-mono text-sm" />
            </label>
            <label className="block text-xs font-semibold text-slate-700">
              Ads / Promoted (%)
              <input type="number" min="0" max="40" step="0.5" value={adPct} onChange={(e) => setAdPct(Number(e.target.value) || 0)} className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-2.5 font-mono text-sm" />
            </label>
          </div>
        </div>

        {/* Instant Summary Card */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-7">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
              {focusPlatform ? `${focusPlatform.name} Snapshot` : `Best Net Profit: ${highlight.platform.name}`}
            </div>
            <div className="mt-2 flex flex-wrap items-baseline gap-4">
              <div className="font-mono text-4xl font-extrabold text-slate-900">
                {mode === 'forward' ? fmt(highlight.calc.netProfit) : fmt(highlight.neededPrice)}
              </div>
              <div className="text-xs text-slate-500">
                {mode === 'forward'
                  ? `net profit (${highlight.calc.marginPct.toFixed(1)}% margin · ${highlight.calc.effectiveFeePct.toFixed(1)}% total fees)`
                  : `suggested total price (buyer pays) to clear ${fmt(targetProfit)} net`}
              </div>
            </div>
            <p className="mt-2 text-xs text-slate-600">{highlight.platform.breakdown}</p>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-3 rounded-xl bg-slate-50 p-3 text-xs">
            <div>
              <div className="text-slate-500">Gross Sale</div>
              <div className="font-mono font-bold text-slate-900">{fmt(highlight.calc.gross)}</div>
            </div>
            <div>
              <div className="text-slate-500">Platform + Ad Fees</div>
              <div className="font-mono font-bold text-rose-700">-{fmt(highlight.calc.totalFees)}</div>
            </div>
            <div>
              <div className="text-slate-500">Item + Shipping</div>
              <div className="font-mono font-bold text-slate-800">-{fmt(highlight.calc.totalCost)}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Live Side-by-Side Comparison Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-5 py-3 text-sm font-bold text-slate-900">
          Live Side-by-Side Comparison ({PLATFORMS.length} Platforms)
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-2.5">Platform</th>
                <th className="px-4 py-2.5 text-right">Total Fees</th>
                <th className="px-4 py-2.5 text-right">Fee %</th>
                <th className="px-4 py-2.5 text-right">{mode === 'forward' ? 'Net Profit' : 'List Price Needed'}</th>
                <th className="px-4 py-2.5 text-right">Margin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map(({ platform, calc, neededPrice }, idx) => (
                <tr key={platform.id} className={focusPlatform?.id === platform.id ? 'bg-emerald-50/70' : idx === 0 ? 'bg-emerald-50/30' : 'hover:bg-slate-50'}>
                  <td className="px-4 py-2.5 font-semibold">
                    <Link to={`/${platform.slug}`} className="text-slate-900 hover:text-emerald-700 hover:underline">
                      {platform.name}
                    </Link>
                    <span className="ml-2 text-[10px] font-normal text-slate-400">{platform.region}</span>
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-rose-700">{fmt(calc.totalFees)}</td>
                  <td className="px-4 py-2.5 text-right font-mono text-slate-600">{calc.effectiveFeePct.toFixed(1)}%</td>
                  <td className={`px-4 py-2.5 text-right font-mono font-bold ${mode === 'forward' && calc.netProfit < 0 ? 'text-red-600' : 'text-emerald-800'}`}>
                    {mode === 'forward' ? fmt(calc.netProfit) : fmt(neededPrice)}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-slate-600">{calc.marginPct.toFixed(1)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

import React, { useEffect, useMemo, useState } from 'react';
import { Check, ChevronDown, Coffee, Copy, Download, Link2, Shirt, Sparkles, Tag } from 'lucide-react';
import { PLATFORMS, computeFees, solveListingPrice } from '../data/platforms.js';

const fmt = (n) => `$${Number(n || 0).toFixed(2)}`;

const FALLBACK_COLORS = {
  etsy: 'bg-orange-500 text-white',
  ebay: 'bg-blue-600 text-white',
  shopify: 'bg-emerald-600 text-white',
  stripe: 'bg-indigo-600 text-white',
  paypal: 'bg-sky-700 text-white',
  square: 'bg-slate-900 text-white',
  poshmark: 'bg-rose-700 text-white',
  depop: 'bg-red-600 text-white',
  mercari: 'bg-indigo-500 text-white',
  tiktok: 'bg-zinc-900 text-white',
  stockx: 'bg-emerald-700 text-white',
  amazon: 'bg-amber-500 text-slate-950',
};

function PlatformLogo({ platform, size = 'sm' }) {
  const [failed, setFailed] = useState(false);
  const dim = size === 'lg' ? 'h-12 w-12 rounded-2xl' : 'h-8 w-8 rounded-lg';
  const imgDim = size === 'lg' ? 'h-7 w-7' : 'h-5 w-5';

  if (failed || !platform.domain) {
    return (
      <span className={`flex shrink-0 items-center justify-center font-extrabold shadow-sm ${dim} ${size === 'lg' ? 'text-sm' : 'text-[10px]'} ${FALLBACK_COLORS[platform.id] || 'bg-slate-800 text-white'}`}>
        {platform.name.slice(0, 2)}
      </span>
    );
  }
  return (
    <span className={`flex shrink-0 items-center justify-center border border-slate-200 bg-white shadow-sm ${dim}`}>
      <img
        src={`https://www.google.com/s2/favicons?domain=${platform.domain}&sz=64`}
        alt={`${platform.name} logo`}
        className={`${imgDim} object-contain`}
        loading="lazy"
        onError={() => setFailed(true)}
      />
    </span>
  );
}

const PRESETS = [
  { label: 'Mug', price: 24, cost: 6, ship: 5, Icon: Coffee },
  { label: 'T-Shirt', price: 35, cost: 11, ship: 4.5, Icon: Shirt },
  { label: 'Sneakers', price: 180, cost: 95, ship: 12, Icon: Tag },
  { label: 'Digital PDF', price: 12, cost: 0, ship: 0, Icon: Sparkles },
];

export default function FeeComparator({ focusPlatform = null }) {
  const initParams = useMemo(() => {
    const sp = new URLSearchParams(typeof window !== 'undefined' ? window.location.search : '');
    return {
      id: sp.get('id'),
      mode: sp.get('m') === 'reverse' ? 'reverse' : 'forward',
      price: Number(sp.get('p')) || 35,
      target: Number(sp.get('t')) || 20,
      cost: sp.has('c') ? Number(sp.get('c')) || 0 : 11,
      ship: sp.has('s') ? Number(sp.get('s')) || 0 : 4.5,
      ad: Number(sp.get('ad')) || 0,
    };
  }, []);

  const [selectedId, setSelectedId] = useState(focusPlatform?.id || initParams.id || 'etsy');
  const [mode, setMode] = useState(initParams.mode);
  const [salePrice, setSalePrice] = useState(initParams.price);
  const [targetProfit, setTargetProfit] = useState(initParams.target);
  const [itemCost, setItemCost] = useState(initParams.cost);
  const [shippingCost, setShippingCost] = useState(initParams.ship);
  const [shippingCharged, setShippingCharged] = useState(0);
  const [adPct, setAdPct] = useState(initParams.ad);
  const [showMore, setShowMore] = useState(initParams.ad > 0);
  const [copied, setCopied] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);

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
  const maxNeeded = Math.max(1, ...rows.map((r) => r.neededPrice));

  const copyShareLink = async () => {
    const q = new URLSearchParams({ m: mode, p: salePrice, t: targetProfit, c: itemCost, s: shippingCost, ad: adPct, id: activePlatform.id });
    const url = `${window.location.origin}${window.location.pathname}?${q.toString()}`;
    try {
      await navigator.clipboard.writeText(url);
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 1800);
    } catch { /* ignore */ }
  };

  const exportCsv = () => {
    const header = ['Platform', 'Fee Total ($)', 'Effective Fee (%)', 'Net Profit ($)', 'Margin (%)', 'Needed Price for Target ($)'];
    const body = rows.map((r) => [
      r.platform.name,
      r.calc.totalFees.toFixed(2),
      r.calc.effectiveFeePct.toFixed(1),
      r.calc.netProfit.toFixed(2),
      r.calc.marginPct.toFixed(1),
      r.neededPrice.toFixed(2),
    ]);
    const csv = [header, ...body].map((row) => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `seller-fees-comparison-${salePrice}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const health = current.calc.netProfit < 0
    ? { label: 'Losing money', cls: 'bg-rose-100 text-rose-700' }
    : current.calc.marginPct < 15
      ? { label: 'Thin profit', cls: 'bg-amber-100 text-amber-800' }
      : { label: 'Healthy profit', cls: 'bg-emerald-100 text-emerald-800' };

  const copySummary = async () => {
    const text = mode === 'forward'
      ? `${activePlatform.name} Breakdown\nBuyer pays: ${fmt(current.calc.gross)}\nFees: -${fmt(current.calc.totalFees)}\nCost + shipping: -${fmt(current.calc.totalCost)}\nYou keep: ${fmt(current.calc.netProfit)} (${current.calc.marginPct.toFixed(1)}% margin)`
      : `${activePlatform.name} Pricing\nTarget profit: ${fmt(targetProfit)}\nCosts: ${fmt(itemCost + shippingCost)}\nSuggested listing price: ${fmt(current.neededPrice)}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch { /* ignore */ }
  };

  return (
    <div className="space-y-8">
      {/* 1-click presets */}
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
            <button type="button" onClick={() => setMode('forward')} className={`flex-1 rounded-xl py-2 text-xs font-semibold transition ${mode === 'forward' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'}`}>
              What do I keep?
            </button>
            <button type="button" onClick={() => setMode('reverse')} className={`flex-1 rounded-xl py-2 text-xs font-semibold transition ${mode === 'reverse' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'}`}>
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
                <input type="number" min="0" step="0.5" value={itemCost} onChange={(e) => setItemCost(Number(e.target.value) || 0)} className="mt-1 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-base font-semibold focus:border-emerald-600 focus:bg-white focus:outline-none sm:text-sm" />
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-slate-600">Shipping you pay ($)</span>
                <input type="number" min="0" step="0.5" value={shippingCost} onChange={(e) => setShippingCost(Number(e.target.value) || 0)} className="mt-1 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-base font-semibold focus:border-emerald-600 focus:bg-white focus:outline-none sm:text-sm" />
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

        {/* Right: Receipt-style crystal-clear breakdown */}
        <div className="flex flex-col justify-between gap-5 rounded-2xl bg-slate-50 p-6 lg:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-3.5">
              <PlatformLogo platform={activePlatform} size="lg" />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-slate-600">{activePlatform.name}</span>
                  {mode === 'forward' && (
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${health.cls}`}>{health.label}</span>
                  )}
                </div>
                <div className={`mt-0.5 text-4xl font-extrabold tracking-tight tabular-nums sm:text-5xl ${mode === 'forward' && current.calc.netProfit < 0 ? 'text-rose-600' : 'text-emerald-700'}`}>
                  {mode === 'forward' ? fmt(current.calc.netProfit) : fmt(current.neededPrice)}
                </div>
                <div className="text-xs text-slate-500">
                  {mode === 'forward' ? `you take home (${current.calc.marginPct.toFixed(1)}% margin)` : `charge this to keep ${fmt(targetProfit)}`}
                </div>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={copyShareLink}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-100"
              >
                {linkCopied ? <Check size={13} className="text-emerald-600" /> : <Link2 size={13} />}
                {linkCopied ? 'Link copied' : 'Share link'}
              </button>
              <button
                type="button"
                onClick={copySummary}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-100"
              >
                {copied ? <Check size={13} className="text-emerald-600" /> : <Copy size={13} />}
                {copied ? 'Copied' : 'Copy math'}
              </button>
            </div>
          </div>

          {mode === 'forward' && (
            <>
              <div className="flex h-4 w-full overflow-hidden rounded-full bg-slate-200 p-0.5">
                <div style={{ width: `${profitShare}%` }} className="rounded-l-full bg-emerald-500 transition-all duration-300" />
                <div style={{ width: `${costShare}%` }} className="bg-slate-400 transition-all duration-300" />
                <div style={{ width: `${feeShare}%` }} className="rounded-r-full bg-rose-400 transition-all duration-300" />
              </div>

              {/* Receipt lines */}
              <div className="divide-y divide-slate-200/70 rounded-xl border border-slate-200 bg-white px-4 py-1 text-xs">
                <div className="flex justify-between py-2">
                  <span className="text-slate-600">Buyer pays</span>
                  <span className="font-mono font-semibold text-slate-900">{fmt(current.calc.gross)}</span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-slate-600">{activePlatform.name} fee ({current.calc.effectiveFeePct.toFixed(1)}%)</span>
                  <span className="font-mono font-semibold text-rose-600">−{fmt(current.calc.totalFees)}</span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-slate-600">Your item cost + shipping</span>
                  <span className="font-mono font-semibold text-slate-700">−{fmt(current.calc.totalCost)}</span>
                </div>
                <div className="flex justify-between py-2.5 text-sm font-bold">
                  <span className="text-slate-900">Profit you keep</span>
                  <span className={`font-mono ${current.calc.netProfit < 0 ? 'text-rose-600' : 'text-emerald-700'}`}>
                    {fmt(current.calc.netProfit)}
                  </span>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Real-logo Comparison Bars */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-900">
            {mode === 'forward' ? 'All 12 platforms — ranked by what you keep' : 'Lowest listing price needed on each platform'}
          </h2>
          <div className="flex items-center gap-3">
            <span className="hidden text-xs text-slate-500 sm:inline">Tap any logo to inspect</span>
            <button
              type="button"
              onClick={exportCsv}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              <Download size={12} /> Export CSV
            </button>
          </div>
        </div>
        <div className="space-y-1.5">
          {rows.map(({ platform, calc, neededPrice }) => {
            const val = mode === 'forward' ? calc.netProfit : neededPrice;
            const barPct = mode === 'forward'
              ? Math.max(3, (Math.max(0, val) / maxProfit) * 100)
              : Math.max(6, (neededPrice / maxNeeded) * 100);
            const selected = platform.id === activePlatform.id;
            return (
              <button
                key={platform.id}
                type="button"
                onClick={() => setSelectedId(platform.id)}
                className={`flex w-full items-center gap-3 rounded-2xl px-3 py-2 text-left transition ${
                  selected ? 'bg-slate-900 text-white shadow-sm' : 'hover:bg-slate-50'
                }`}
              >
                <PlatformLogo platform={platform} />
                <span className="w-28 shrink-0 text-xs font-bold sm:w-36">{platform.name}</span>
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
                  −{fmt(calc.totalFees)} fee
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

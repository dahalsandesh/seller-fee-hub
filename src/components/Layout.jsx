import React from 'react';
import { Link } from 'react-router-dom';
import { Calculator } from 'lucide-react';

export default function Layout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-[#fafaf9] text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/85 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5 font-bold tracking-tight text-slate-900">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-900 text-white">
              <Calculator size={16} />
            </span>
            <span className="text-base">SellerFee</span>
          </Link>
          <nav className="flex items-center gap-5 text-sm font-medium text-slate-600">
            <Link to="/etsy-fee-calculator" className="hidden sm:inline hover:text-slate-900">Etsy</Link>
            <Link to="/ebay-fee-calculator" className="hidden sm:inline hover:text-slate-900">eBay</Link>
            <Link to="/stripe-fee-calculator" className="hidden sm:inline hover:text-slate-900">Stripe</Link>
            <Link to="/compare" className="rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800">Compare</Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 sm:py-10">{children}</main>
      <footer className="border-t border-slate-200/70 bg-white">
        <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>© {new Date().getFullYear()} SellerFee · Simple profit math, zero signups.</div>
          <div className="flex flex-wrap gap-4 font-medium">
            <a href="https://labels.dahalsandesh.com.np" className="hover:text-slate-900">LabelSheet</a>
            <a href="https://invoice.dahalsandesh.com.np" className="hover:text-slate-900">Invoice Studio</a>
            <Link to="/about" className="hover:text-slate-900">About</Link>
            <Link to="/privacy" className="hover:text-slate-900">Privacy</Link>
            <Link to="/terms" className="hover:text-slate-900">Terms</Link>
            <Link to="/contact" className="hover:text-slate-900">Contact</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

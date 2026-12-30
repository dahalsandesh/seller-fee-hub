import React from 'react';
import { Link } from 'react-router-dom';
import { Calculator } from 'lucide-react';

export default function Layout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <Link to="/" className="flex items-center gap-2 font-bold tracking-tight">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-700 text-white">
              <Calculator size={18} />
            </span>
            <span className="text-base sm:text-lg">SellerFee Hub</span>
          </Link>
          <nav className="flex items-center gap-4 text-sm font-medium text-slate-600">
            <Link to="/compare" className="hover:text-emerald-700">Compare All</Link>
            <Link to="/etsy-fee-calculator" className="hidden sm:inline hover:text-emerald-700">Etsy</Link>
            <Link to="/ebay-fee-calculator" className="hidden sm:inline hover:text-emerald-700">eBay</Link>
            <Link to="/stripe-fee-calculator" className="hidden sm:inline hover:text-emerald-700">Stripe</Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">{children}</main>
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>© {new Date().getFullYear()} SellerFee Hub · Estimates only — verify exact fees on each platform.</div>
          <div className="flex flex-wrap gap-4 font-medium">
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

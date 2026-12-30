import React, { useEffect } from 'react';
const Wrap = ({ title, children }) => {
  useEffect(() => { document.title = `${title} — SellerFee Hub`; }, [title]);
  return (
    <article className="mx-auto max-w-3xl space-y-4 rounded-2xl border border-slate-200 bg-white p-6 text-sm leading-relaxed text-slate-700 shadow-sm sm:p-8">
      <h1 className="text-2xl font-extrabold text-slate-900">{title}</h1>
      {children}
    </article>
  );
};
export const About = () => <Wrap title="About SellerFee Hub"><p>SellerFee Hub helps independent sellers, resellers, and small businesses compare real marketplace fees and price products profitably in seconds — with no signups or spreadsheets required.</p></Wrap>;
export const Privacy = () => <Wrap title="Privacy Policy"><p>All calculations run locally inside your browser. We do not store your prices, costs, or profit margins. Third-party vendors including Google may use cookies to serve relevant advertising.</p></Wrap>;
export const Terms = () => <Wrap title="Terms of Service"><p>Fee estimates reflect common baseline US rates and are provided “as is”. Always confirm final commission, category, tax, and payout fees inside your official seller dashboard.</p></Wrap>;
export const Contact = () => <Wrap title="Contact"><p>Spotted a recent fee change or want a regional calculator (UK, Canada, Australia) added? Email <strong>support@sellerfeehub.com</strong>.</p></Wrap>;

// Standard baseline US fee structures (user can adjust Ad % / shipping / cost live).
// Always include disclaimer that exact rates vary by seller tier, category, and country.
export const PLATFORMS = [
  { id: 'etsy', domain: 'etsy.com', slug: 'etsy-fee-calculator', name: 'Etsy', region: 'US Standard', percent: 9.5, fixed: 0.45, breakdown: '6.5% transaction + 3% processing + $0.25 payment + $0.20 listing fee', notes: 'Optional Offsite Ads add 12%–15% on attributed sales.' },
  { id: 'ebay', domain: 'ebay.com', slug: 'ebay-fee-calculator', name: 'eBay', region: 'US Most Categories', percent: 13.6, fixed: 0.40, breakdown: '13.6% final value fee + $0.40 per order (orders > $10)', notes: 'Sneakers, guitars, and business categories have lower tiers.' },
  { id: 'shopify', domain: 'shopify.com', slug: 'shopify-payments-fee-calculator', name: 'Shopify Basic', region: 'US Payments', percent: 2.9, fixed: 0.30, breakdown: '2.9% + $0.30 online card rate (excludes monthly plan)', notes: 'Third-party gateways add up to 2% extra transaction fee.' },
  { id: 'stripe', domain: 'stripe.com', slug: 'stripe-fee-calculator', name: 'Stripe', region: 'US Cards', percent: 2.9, fixed: 0.30, breakdown: '2.9% + $0.30 standard domestic card charge', notes: 'International cards add +1.5%; currency conversion adds +1%.' },
  { id: 'paypal', domain: 'paypal.com', slug: 'paypal-goods-services-fee-calculator', name: 'PayPal', region: 'US Goods & Services', percent: 2.99, fixed: 0.49, breakdown: '2.99% + $0.49 standard online commercial payment', notes: 'Invoiced Checkout cards run 3.49% + $0.49.' },
  { id: 'square', domain: 'squareup.com', slug: 'square-fee-calculator', name: 'Square', region: 'US Online / Tap', percent: 2.9, fixed: 0.30, breakdown: '2.9% + $0.30 online (in-person tap/chip is 2.6% + $0.10)', notes: 'Manually keyed card-not-present transactions cost 3.5% + $0.15.' },
  { id: 'poshmark', domain: 'poshmark.com', slug: 'poshmark-fee-calculator', name: 'Poshmark', region: 'US Standard', percent: 20.0, fixed: 0, minFeeSaleThreshold: 15, minFeeFlat: 2.95, breakdown: 'Flat $2.95 under $15 · 20% commission on sales $15+', notes: 'Buyer typically pays shipping label.' },
  { id: 'depop', domain: 'depop.com', slug: 'depop-fee-calculator', name: 'Depop', region: 'US Payments', percent: 3.3, fixed: 0.45, breakdown: '0% selling fee in US + 3.3% + $0.45 payment processing', notes: 'Boosted Listings add 8% on promoted orders.' },
  { id: 'mercari', domain: 'mercari.com', slug: 'mercari-fee-calculator', name: 'Mercari', region: 'US Standard', percent: 10.0, fixed: 0, breakdown: '10% flat selling fee on item price + shipping charged to buyer', notes: 'Check category promotions & direct deposit fees.' },
  { id: 'tiktok', domain: 'tiktok.com', slug: 'tiktok-shop-fee-calculator', name: 'TikTok Shop', region: 'US Standard', percent: 6.0, fixed: 0, breakdown: '6% baseline referral fee across most US categories', notes: 'Creator affiliate commission (if used) is extra.' },
  { id: 'stockx', domain: 'stockx.com', slug: 'stockx-fee-calculator', name: 'StockX', region: 'US Level 1', percent: 12.0, fixed: 0, breakdown: '9% transaction (Level 1) + 3% payment processing', notes: 'Higher seller levels drop transaction fee down to 7%.' },
  { id: 'amazon', domain: 'amazon.com', slug: 'amazon-referral-fee-calculator', name: 'Amazon (Referral)', region: 'US Typical FBM', percent: 15.0, fixed: 0, minFeeFloor: 0.30, breakdown: '~15% referral fee ($0.30 minimum per item; varies 8%–20% by category)', notes: 'Does not include FBA pick-and-pack fulfillment or storage.' },
];

export function computeFees(platform, { salePrice = 0, shippingCharged = 0, itemCost = 0, shippingCost = 0, adPct = 0 }) {
  const gross = Math.max(0, Number(salePrice) || 0) + Math.max(0, Number(shippingCharged) || 0);
  let platformFee = 0;
  if (platform.minFeeSaleThreshold && gross < platform.minFeeSaleThreshold) {
    platformFee = gross > 0 ? platform.minFeeFlat : 0;
  } else {
    platformFee = gross > 0 ? (gross * platform.percent) / 100 + platform.fixed : 0;
    if (platform.minFeeFloor && gross > 0 && platformFee < platform.minFeeFloor) {
      platformFee = platform.minFeeFloor;
    }
  }
  const adFee = (gross * Math.max(0, Number(adPct) || 0)) / 100;
  const totalFees = platformFee + adFee;
  const totalCost = Math.max(0, Number(itemCost) || 0) + Math.max(0, Number(shippingCost) || 0);
  const netProfit = gross - totalFees - totalCost;
  const effectiveFeePct = gross > 0 ? (totalFees / gross) * 100 : 0;
  const marginPct = gross > 0 ? (netProfit / gross) * 100 : 0;
  return { gross, platformFee, adFee, totalFees, totalCost, netProfit, effectiveFeePct, marginPct };
}

export function solveListingPrice(platform, { targetProfit = 20, itemCost = 0, shippingCost = 0, adPct = 0 }) {
  const totalPct = (platform.percent + Math.max(0, Number(adPct) || 0)) / 100;
  const denom = Math.max(0.05, 1 - totalPct);
  const needed = (Math.max(0, Number(targetProfit) || 0) + Math.max(0, Number(itemCost) || 0) + Math.max(0, Number(shippingCost) || 0) + platform.fixed) / denom;
  if (platform.minFeeSaleThreshold && needed < platform.minFeeSaleThreshold) {
    return (Math.max(0, Number(targetProfit) || 0) + Math.max(0, Number(itemCost) || 0) + Math.max(0, Number(shippingCost) || 0) + platform.minFeeFlat) / Math.max(0.05, 1 - Math.max(0, Number(adPct) || 0) / 100);
  }
  if (platform.minFeeFloor && (needed * platform.percent) / 100 + platform.fixed < platform.minFeeFloor) {
    return (Math.max(0, Number(targetProfit) || 0) + Math.max(0, Number(itemCost) || 0) + Math.max(0, Number(shippingCost) || 0) + platform.minFeeFloor) / Math.max(0.05, 1 - Math.max(0, Number(adPct) || 0) / 100);
  }
  return needed;
}

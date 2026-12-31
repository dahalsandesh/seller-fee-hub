import test from 'node:test';
import assert from 'node:assert/strict';
import { PLATFORMS, computeFees, solveListingPrice } from '../src/data/platforms.js';

const get = (id) => PLATFORMS.find((p) => p.id === id);

test('Amazon referral fee charges 15% with $0.30 minimum floor, not +$0.30 flat', () => {
  const amz = get('amazon');
  const r35 = computeFees(amz, { salePrice: 35 });
  assert.equal(Number(r35.platformFee.toFixed(2)), 5.25);
  const r1 = computeFees(amz, { salePrice: 1 });
  assert.equal(Number(r1.platformFee.toFixed(2)), 0.30);
});

test('Poshmark charges flat $2.95 under $15 and 20% at or above $15', () => {
  const pm = get('poshmark');
  assert.equal(computeFees(pm, { salePrice: 10 }).platformFee, 2.95);
  assert.equal(computeFees(pm, { salePrice: 50 }).platformFee, 10.0);
});

test('Reverse pricing solver matches forward profit target accurately', () => {
  for (const p of PLATFORMS) {
    const price = solveListingPrice(p, { targetProfit: 20, itemCost: 10, shippingCost: 4, adPct: 0 });
    const check = computeFees(p, { salePrice: price, itemCost: 10, shippingCost: 4, adPct: 0 });
    assert.ok(Math.abs(check.netProfit - 20) < 0.05, `${p.id} mismatch: ${check.netProfit}`);
  }
});

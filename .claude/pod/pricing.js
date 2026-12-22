#!/usr/bin/env node
'use strict';

/**
 * Unit economics for print-on-demand offers.
 *
 * Usage: node .claude/pod/pricing.js offers.json
 *        cat offers.json | node .claude/pod/pricing.js
 *
 * Input:
 * {
 *   "paymentPercent": 4.4, "paymentFixed": 0.3, "platformPercent": 2,
 *   "refundPercent": 3, "targetProfitPercent": 10, "cpaScenarios": [30, 35, 40],
 *   "offers": [{ "name": "2-pack", "price": 65, "productCost": 16, "shippingCost": 6,
 *                "shippingCharged": 0 }]
 * }
 * refundPercent treats a refunded order as lost revenue with every cost still paid.
 */

const fs = require('fs');

function readNumber(source, key, fallback) {
  const value = source[key] === undefined ? fallback : source[key];
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    throw new Error(`"${key}" must be a number of 0 or more`);
  }
  return value;
}

function round(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function analyzeOffer(offer, config) {
  const revenue = readNumber(offer, 'price') + readNumber(offer, 'shippingCharged', 0);
  if (revenue === 0) throw new Error('"price" must be above 0');

  const landedCost = readNumber(offer, 'productCost') + readNumber(offer, 'shippingCost');
  const fees = revenue * (config.paymentPercent + config.platformPercent) / 100 + config.paymentFixed;
  const refundLoss = revenue * config.refundPercent / 100;
  const breakEvenCpa = revenue - landedCost - fees - refundLoss;
  const targetCpa = breakEvenCpa - revenue * config.targetProfitPercent / 100;

  return {
    name: String(offer.name || 'offer'),
    revenue: round(revenue),
    landedCost: round(landedCost),
    fees: round(fees),
    refundLoss: round(refundLoss),
    breakEvenCpa: round(breakEvenCpa),
    breakEvenRoas: breakEvenCpa > 0 ? round(revenue / breakEvenCpa) : null,
    targetCpa: round(targetCpa),
    targetRoas: targetCpa > 0 ? round(revenue / targetCpa) : null,
    profitAtCpa: config.cpaScenarios.map(cpa => ({ cpa, profit: round(breakEvenCpa - cpa) }))
  };
}

function analyze(input) {
  if (!input || !Array.isArray(input.offers) || input.offers.length === 0) {
    throw new Error('"offers" must be a non-empty list');
  }
  const cpaScenarios = input.cpaScenarios === undefined ? [30, 35, 40] : input.cpaScenarios;
  if (!Array.isArray(cpaScenarios) || cpaScenarios.some(cpa => !Number.isFinite(cpa) || cpa < 0)) {
    throw new Error('"cpaScenarios" must be a list of numbers of 0 or more');
  }
  // Fees differ by country and plan, so they have no silent default.
  const config = {
    paymentPercent: readNumber(input, 'paymentPercent'),
    paymentFixed: readNumber(input, 'paymentFixed'),
    platformPercent: readNumber(input, 'platformPercent'),
    refundPercent: readNumber(input, 'refundPercent', 0),
    targetProfitPercent: readNumber(input, 'targetProfitPercent', 0),
    cpaScenarios
  };
  return input.offers.map(offer => analyzeOffer(offer, config));
}

function toMarkdown(results) {
  const cpas = results[0].profitAtCpa.map(entry => entry.cpa);
  const header = ['Gói', 'Thu', 'Vốn + ship', 'Phí', 'Hoàn tiền', 'CPA hòa vốn', 'ROAS hòa vốn', 'CPA mục tiêu', 'ROAS mục tiêu',
    ...cpas.map(cpa => `Lãi nếu CPA $${cpa}`)];
  const rows = results.map(item => [
    item.name.replace(/\|/g, '/'), item.revenue, item.landedCost, item.fees, item.refundLoss, item.breakEvenCpa,
    item.breakEvenRoas === null ? 'luôn lỗ' : item.breakEvenRoas,
    item.targetCpa,
    item.targetRoas === null ? 'không đạt' : item.targetRoas,
    ...item.profitAtCpa.map(entry => entry.profit)
  ]);
  return [header, header.map(() => '---'), ...rows].map(row => `| ${row.join(' | ')} |`).join('\n');
}

if (require.main === module) {
  try {
    const raw = fs.readFileSync(process.argv[2] || 0, 'utf8');
    console.log(toMarkdown(analyze(JSON.parse(raw))));
  } catch (error) {
    console.error(`[pod-pricing] ${error.message}`);
    process.exit(1);
  }
}

module.exports = { analyze, toMarkdown };

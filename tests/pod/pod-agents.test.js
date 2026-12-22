'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const root = path.join(__dirname, '..', '..');
const script = path.join(root, '.claude', 'pod', 'pricing.js');
const { analyze, toMarkdown } = require(script);

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    console.log(`  ✓ ${name}`);
    passed++;
  } catch (error) {
    console.log(`  ✗ ${name}\n    ${error.message}`);
    failed++;
  }
}

const fees = { paymentPercent: 4.4, paymentFixed: 0.3, platformPercent: 2 };
const offer = { name: 'Bundle', price: 65, productCost: 16, shippingCost: 6 };

test('computes break-even CPA and ROAS', () => {
  const [result] = analyze({ ...fees, offers: [offer] });
  assert.strictEqual(result.fees, 4.46);
  assert.strictEqual(result.breakEvenCpa, 38.54);
  assert.strictEqual(result.breakEvenRoas, 1.69);
  assert.deepStrictEqual(result.profitAtCpa[2], { cpa: 40, profit: -1.46 });
});

test('includes refunds, target profit and charged shipping', () => {
  const [result] = analyze({
    ...fees, refundPercent: 5, targetProfitPercent: 10, offers: [{ ...offer, price: 60, shippingCharged: 5 }]
  });
  assert.strictEqual(result.breakEvenCpa, 35.29);
  assert.strictEqual(result.targetCpa, 28.79);
});

test('marks an offer that loses money before ads', () => {
  const results = analyze({ ...fees, offers: [{ ...offer, price: 20 }] });
  assert.strictEqual(results[0].breakEvenRoas, null);
  assert.ok(toMarkdown(results).includes('luôn lỗ'));
});

test('rejects missing costs and fees', () => {
  assert.throws(() => analyze({ ...fees, offers: [{ price: 65 }] }), /productCost/);
  assert.throws(() => analyze({ offers: [offer] }), /paymentPercent/);
  assert.throws(() => analyze({ ...fees, offers: [] }), /offers/);
});

test('CLI reads stdin and fails cleanly on bad input', () => {
  const ok = spawnSync(process.execPath, [script], { input: JSON.stringify({ ...fees, offers: [offer] }), encoding: 'utf8' });
  assert.strictEqual(ok.status, 0, ok.stderr);
  assert.ok(ok.stdout.includes('38.54'));
  assert.strictEqual(spawnSync(process.execPath, [script], { input: '{', encoding: 'utf8' }).status, 1);
});

test('every POD agent is well formed and listed in /pod', () => {
  const dir = path.join(root, '.claude', 'agents');
  const names = fs.readdirSync(dir).filter(file => /^pod-.*\.md$/.test(file)).map(file => file.slice(0, -3));
  const command = fs.readFileSync(path.join(root, '.claude', 'commands', 'pod.md'), 'utf8');
  const listed = [...command.matchAll(/`(pod-[a-z-]+)`/g)].map(match => match[1]);
  assert.deepStrictEqual([...listed].sort(), [...names].sort());

  for (const name of names) {
    const content = fs.readFileSync(path.join(dir, `${name}.md`), 'utf8');
    const frontmatter = content.split(/^---\r?$/m)[1];
    assert.match(frontmatter, new RegExp(`^name: ${name}\\r?$`, 'm'));
    // Quoted, because an unquoted colon makes the YAML invalid.
    assert.match(frontmatter, /^description: ".+"\r?$/m);
    assert.ok(content.includes('.claude/pod/playbook.md'), `${name} must read the playbook`);
    for (const [, reference] of content.matchAll(/`(pod-[a-z-]+)`/g)) {
      assert.ok(names.includes(reference), `${name} points to unknown agent ${reference}`);
    }
  }
});

console.log(`\nPassed: ${passed}\nFailed: ${failed}`);
process.exit(failed > 0 ? 1 : 0);

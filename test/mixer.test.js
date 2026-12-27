import test from 'node:test';
import assert from 'node:assert/strict';
import {
  mixPigments,
  rgbToHex,
  hexToRgb,
  parseHex,
  rgbToLab,
  deltaE2000,
  accuracyFromDeltaE,
  findNearestSwatch,
  formatFormula,
  normalizeRecipe,
  solveHexToRecipe,
} from '../src/index.js';

test('Cobalt Blue + Cadmium Yellow produces vivid green rather than RGB grey', () => {
  const [r, g, b] = mixPigments([0, 2, 2, 0, 0, 0]);
  assert.ok(g > r, `Expected G (${g}) > R (${r})`);
  assert.ok(g > b, `Expected G (${g}) > B (${b})`);
  assert.match(rgbToHex([r, g, b]), /^#[0-9a-f]{6}$/);
});

test('Empty mix returns neutral canvas off-white', () => {
  assert.deepEqual(mixPigments([0, 0, 0, 0, 0, 0]), [246, 246, 242]);
});

test('CIEDE2000 identity, symmetry, and studio accuracy curve', () => {
  const labA = rgbToLab([238, 64, 22]);
  const labB = rgbToLab([0, 130, 219]);
  assert.equal(deltaE2000(labA, labA), 0);
  assert.ok(Math.abs(deltaE2000(labA, labB) - deltaE2000(labB, labA)) < 1e-9);
  assert.equal(accuracyFromDeltaE(0), 100);
  assert.ok(accuracyFromDeltaE(36) > 35 && accuracyFromDeltaE(36) < 39);
});

test('findNearestSwatch identifies Clover Green at 100%', () => {
  const lab = rgbToLab(mixPigments([0, 2, 2, 0, 0, 0]));
  const nearest = findNearestSwatch(lab);
  assert.equal(nearest.name, 'Clover Green');
  assert.equal(nearest.pct, 100);
});

test('formatFormula and normalizeRecipe produce compact studio ratios', () => {
  assert.equal(formatFormula([0, 2, 2, 0, 0, 0]), '2Y + 2B');
  assert.deepEqual(normalizeRecipe([0, 4, 4, 0, 0, 0]), [0, 1, 1, 0, 0, 0]);
  assert.equal(parseHex('#396'), '#339966');
  assert.deepEqual(hexToRgb('#396'), [51, 153, 102]);
  assert.equal(parseHex('not-a-hex'), null);
});

test('solveHexToRecipe reaches >= 94% accuracy on key target swatches', () => {
  for (const hex of ['#6c9a5e', '#b85c42', '#5b3a7d', '#e8856c']) {
    const solved = solveHexToRecipe(hex);
    assert.ok(solved.acc >= 94, `Expected ${hex} accuracy >= 94%, got ${solved.acc}% (${solved.formula} -> ${solved.mixHex})`);
    assert.ok(solved.formula.length > 0);
  }
  const shortHex = solveHexToRecipe('#396');
  assert.equal(shortHex.targetHex, '#339966');
  assert.throws(() => solveHexToRecipe('xyz'));
});

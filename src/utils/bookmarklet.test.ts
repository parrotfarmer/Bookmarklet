import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseScaleInput,
  calculateBlueprintScale,
  buildBookmarkletCode,
} from './bookmarklet';

test('parseScaleInput parses architectural, ratio, and numeric scales', () => {
  assert.equal(parseScaleInput('1/4" = 1\'-0"'), 48);
  assert.equal(parseScaleInput('1/8" = 1\'-0"'), 96);
  assert.equal(parseScaleInput('1/2" = 1\'-0"'), 24);
  assert.equal(parseScaleInput('1-1/2" = 1\''), 8);
  assert.equal(parseScaleInput('1:96'), 96);
  assert.equal(parseScaleInput('24'), 24);
});

test('calculateBlueprintScale computes enlargement and sheet fit accurately', () => {
  const res = calculateBlueprintScale({
    width: 24,
    height: 36,
    oldScale: '1/4" = 1\'-0"',
    newScale: '1/2" = 1\'-0"',
    targetWidth: 28,
    goal: 'scale',
    unit: 'in',
    paper: 'ARCH_E',
  });

  assert.equal(res.multiplier, 2);
  assert.equal(res.percentageText, '200.0%');
  assert.equal(res.newSizeText, '48.0 × 72.0 in');
  assert.equal(res.outScaleText, '1:24');
  assert.equal(res.outSubText, '1/2"=1\'');
  assert.equal(res.fits, false);
  assert.equal(res.fitHeadline, 'Too large for ARCH_E');
});

test('calculateBlueprintScale handles rotated sheet fit and width mode', () => {
  const res = calculateBlueprintScale({
    width: 36,
    height: 24,
    oldScale: '1/4" = 1\'-0"',
    newScale: '1/4" = 1\'-0"',
    targetWidth: 18,
    goal: 'width',
    unit: 'in',
    paper: 'ARCH_A',
  });

  assert.equal(res.multiplier, 0.5);
  assert.equal(res.percentageText, '50.0%');
  assert.equal(res.newSizeText, '18.0 × 12.0 in');
  assert.equal(res.fits, false);

  const archD = calculateBlueprintScale({
    width: 36,
    height: 24,
    oldScale: '1/4" = 1\'-0"',
    newScale: '1/4" = 1\'-0"',
    targetWidth: 36,
    goal: 'width',
    unit: 'in',
    paper: 'ARCH_D',
  });
  assert.equal(archD.fits, true);
  assert.equal(archD.fitHeadline, 'Fits ARCH_D (rotated 90°)');
});

test('buildBookmarkletCode generates valid JS without font-size toggle or resize', () => {
  const code = buildBookmarkletCode();
  assert.ok(code.startsWith('javascript:'));
  assert.ok(code.includes("Angela's Calculator"));
  assert.ok(code.includes('attachShadow'));
  assert.ok(!code.includes('A±'));
  assert.ok(!code.includes('resize:both'));
  assert.ok(!code.includes('alert('));

  // Verify the JS body parses cleanly as valid syntax
  const jsBody = code.slice('javascript:'.length);
  assert.doesNotThrow(() => new Function(jsBody));
});

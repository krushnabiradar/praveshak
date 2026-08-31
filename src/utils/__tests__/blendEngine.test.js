import { describe, it, expect } from 'vitest';
import { blendCutoff, blendRank } from '../blendEngine.js';

describe('blendCutoff()', () => {
  it('blends 2 years correctly (2025-26 + 2024-25, re-weighted 60/40)', () => {
    const hist = new Map([
      ['2025-26', { OPEN_H: { r1: 97.0 } }],
      ['2024-25', { OPEN_H: { r1: 95.0 } }],
    ]);
    const r = blendCutoff(hist, 'OPEN_H', 'r1');
    // weights: 0.30/(0.30+0.20)=60%, 0.20/(0.30+0.20)=40% => 97*0.6 + 95*0.4 = 58.2 + 38 = 96.2
    expect(r.blendedCutoff).toBeCloseTo(96.2, 1);
    expect(r.minCutoff).toBe(95.0);
    expect(r.maxCutoff).toBe(97.0);
    expect(r.yearsAvailable).toBe(2);
  });

  it('uses single year at full weight when only 1 year available', () => {
    const hist = new Map([['2025-26', { OPEN_H: { r1: 97.0 } }]]);
    const r = blendCutoff(hist, 'OPEN_H', 'r1');
    expect(r.blendedCutoff).toBe(97.0);
    expect(r.yearsAvailable).toBe(1);
  });

  it('works with plain JS objects as historicalCutoffs', () => {
    const hist = {
      '2025-26': { OPEN_H: { r1: 97.0 } }
    };
    const r = blendCutoff(hist, 'OPEN_H', 'r1');
    expect(r.blendedCutoff).toBe(97.0);
    expect(r.yearsAvailable).toBe(1);
  });

  it('returns null when category not present in any year', () => {
    const hist = new Map([['2025-26', { OPEN_H: { r1: 97.0 } }]]);
    expect(blendCutoff(hist, 'SC_H', 'r1')).toBeNull();
  });

  it('returns null for empty historicalCutoffs', () => {
    expect(blendCutoff(new Map(), 'OPEN_H', 'r1')).toBeNull();
    expect(blendCutoff(null, 'OPEN_H', 'r1')).toBeNull();
  });

  it('correctly identifies rising trend', () => {
    const hist = new Map([
      ['2025-26', { OPEN_H: { r1: 97.0 } }],
      ['2024-25', { OPEN_H: { r1: 94.0 } }],
    ]);
    expect(blendCutoff(hist, 'OPEN_H', 'r1').trend).toBe('rising');
  });

  it('correctly identifies falling trend', () => {
    const hist = new Map([
      ['2025-26', { OPEN_H: { r1: 92.0 } }],
      ['2024-25', { OPEN_H: { r1: 95.0 } }],
    ]);
    expect(blendCutoff(hist, 'OPEN_H', 'r1').trend).toBe('falling');
  });
});

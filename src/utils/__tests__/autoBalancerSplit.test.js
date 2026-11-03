import { describe, it, expect } from 'vitest';
import { generateAutoBalancedChoiceList, COUNSELOR_STRATEGIES, normalizeCounselorStrategy } from '../autoBalancer.js';

const mockColleges = [
  {
    code: '6006',
    name: 'College of Engineering, Pune (COEP)',
    city: 'Pune',
    homeUniversity: 'SPPU',
    isTopPick: true,
    tier: 'Tier 1 Prime',
    stars: 5,
    type: 'Autonomous',
    branches: [
      { choiceCode: '600624510', name: 'Computer Engineering', cutoffs: { OPEN_H: { r1: 99.8 }, OPEN_S: { r1: 99.8 }, TFWS: { r1: 99.9 } } }
    ]
  },
  {
    code: '6175',
    name: 'Pimpri Chinchwad College of Engineering',
    city: 'Pune',
    homeUniversity: 'SPPU',
    isTopPick: true,
    tier: 'Tier 2 Established',
    stars: 4.8,
    type: 'Autonomous',
    branches: [
      { choiceCode: '617524510', name: 'Computer Engineering', cutoffs: { OPEN_H: { r1: 90.0 }, OPEN_S: { r1: 90.0 } } }
    ]
  },
  {
    code: '5139',
    name: 'Pravara Rural Engineering College',
    city: 'Ahmednagar',
    homeUniversity: 'SPPU',
    isTopPick: false,
    tier: 'Tier 3',
    stars: 4.0,
    type: 'Private',
    branches: [
      { choiceCode: '513924510', name: 'Computer Engineering', cutoffs: { OPEN_H: { r1: 82.5 }, OPEN_S: { r1: 82.5 } } }
    ]
  }
];

describe('Real-Life Admission Counselor Strategies & Sequencer', () => {
  it('normalizes legacy strategy aliases to modern counselor modes', () => {
    expect(normalizeCounselorStrategy('balanced')).toBe('round1_anchor');
    expect(normalizeCounselorStrategy('conservative')).toBe('conservative_safety');
    expect(normalizeCounselorStrategy('aggressive')).toBe('aggressive_upgrade');
    expect(normalizeCounselorStrategy('round1_anchor')).toBe('round1_anchor');
  });

  it('generates a Round 1 Betterment Anchor list with Rule 9 safeguard and valid classifications', () => {
    const res = generateAutoBalancedChoiceList({
      percentile: 90.0,
      category: 'OPEN',
      homeUniversity: 'SPPU',
      strategyMode: 'round1_anchor',
      targetChoiceCount: 30,
      collegesSource: mockColleges
    });

    expect(res.success).toBe(true);
    expect(res.strategyMode).toBe('round1_anchor');
    expect(res.choices.length).toBeGreaterThan(0);

    // COEP (99.8%) is ambitious dream for a 90.0% candidate (diff = 9.8 >= 2.0)
    const dreamChoice = res.choices.find(c => c.collegeCode === '6006');
    expect(dreamChoice?.classification).toBe('ambitious');

    // PCCOE (90.0%) is moderate target for a 90.0% candidate (diff = 0.0 >= -1.5)
    const targetChoice = res.choices.find(c => c.collegeCode === '6175');
    expect(targetChoice?.classification).toBe('moderate');

    // Pravara (82.5%) is safe anchor for a 90.0% candidate (diff = -7.5 < -1.5)
    const safeChoice = res.choices.find(c => c.collegeCode === '5139');
    expect(safeChoice?.classification).toBe('safe');

    // Preference #1 is choice #1 (subject to DTE Rule 9 auto-freeze if allotted)
    expect(res.choices[0].collegeCode).toBe('6006');
    expect(res.choices[0].isAutoFreezeRisk).toBe(true);
  });

  it('supports Aggressive Betterment Climb for Round 2/3 applicants', () => {
    const res = generateAutoBalancedChoiceList({
      percentile: 90.0,
      category: 'OPEN',
      homeUniversity: 'SPPU',
      strategyMode: 'aggressive_upgrade',
      targetChoiceCount: 30,
      collegesSource: mockColleges
    });

    expect(res.success).toBe(true);
    expect(res.strategyMode).toBe('aggressive_upgrade');
    expect(res.choices.length).toBeGreaterThan(0);
  });

  it('correctly generates large choice lists up to 300 choices with backfilling', () => {
    // Generate 150 mock colleges with 2 branches each = 300 choices
    const largeMockColleges = Array.from({ length: 150 }, (_, i) => ({
      code: `600${i + 10}`,
      name: `Engineering College ${i + 1}`,
      city: 'Pune',
      homeUniversity: 'SPPU',
      branches: [
        { choiceCode: `600${i + 10}24510`, name: 'Computer Engineering', cutoffs: { OPEN_H: { r1: parseFloat((96.0 - (i * 0.08)).toFixed(2)) } } },
        { choiceCode: `600${i + 10}24610`, name: 'Information Technology', cutoffs: { OPEN_H: { r1: parseFloat((95.5 - (i * 0.08)).toFixed(2)) } } }
      ]
    }));

    const res = generateAutoBalancedChoiceList({
      percentile: 92.0,
      category: 'OPEN',
      homeUniversity: 'SPPU',
      strategyMode: 'round1_anchor',
      targetChoiceCount: 300,
      collegesSource: largeMockColleges
    });

    expect(res.success).toBe(true);
    expect(res.choices.length).toBe(300);
    expect(res.choices[0].preferenceNumber).toBe(1);
    expect(res.choices[299].preferenceNumber).toBe(300);
  });
});

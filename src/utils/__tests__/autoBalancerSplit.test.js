import { describe, it, expect } from 'vitest';
import { generateAutoBalancedChoiceList } from '../autoBalancer.js';

const mockColleges = [
  {
    code: '6006',
    name: 'College of Engineering, Pune (COEP)',
    city: 'Pune',
    homeUniversity: 'SPPU',
    isTopPick: true,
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
    stars: 4.0,
    type: 'Private',
    branches: [
      { choiceCode: '513924510', name: 'Computer Engineering', cutoffs: { OPEN_H: { r1: 82.5 }, OPEN_S: { r1: 82.5 } } }
    ]
  }
];

describe('Auto-Balancer Golden Ratio & Split Logic', () => {
  it('generates a sequenced choice list with correct classification distribution', () => {
    const res = generateAutoBalancedChoiceList({
      percentile: 90.0,
      category: 'OPEN',
      homeUniversity: 'SPPU',
      strategyMode: 'balanced',
      targetChoiceCount: 30,
      collegesSource: mockColleges
    });

    expect(res.success).toBe(true);
    expect(res.choices.length).toBeGreaterThan(0);

    // COEP (99.8%) is ambitious for a 90.0% candidate (diff = 9.8 >= 3.0)
    const dreamChoice = res.choices.find(c => c.collegeCode === '6006');
    expect(dreamChoice?.classification).toBe('ambitious');

    // PCCOE (90.0%) is moderate for a 90.0% candidate (diff = 0.0)
    const targetChoice = res.choices.find(c => c.collegeCode === '6175');
    expect(targetChoice?.classification).toBe('moderate');

    // Pravara (82.5%) is safe for a 90.0% candidate (diff = -7.5)
    const safeChoice = res.choices.find(c => c.collegeCode === '5139');
    expect(safeChoice?.classification).toBe('safe');
  });
});

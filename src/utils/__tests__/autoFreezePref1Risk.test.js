import { describe, it, expect } from 'vitest';
import { generateAutoBalancedChoiceList } from '../autoBalancer.js';

describe('Auto-Freeze Preference #1 Risk Trigger (DTE Rule 9)', () => {
  const mockColleges = [
    {
      id: 'c1',
      code: '6006',
      name: 'College 1',
      homeUniversity: 'SPPU',
      isAutonomous: false,
      branches: [{
        id: 'b1',
        name: 'Computer Engineering',
        choiceCode: '600624510',
        historicalCutoffs: {
          '2025-26': { OPEN_H: { r1: 95.0 } }
        },
        cutoffs: { OPEN_H: { r1: 95.0 } }
      }]
    },
    {
      id: 'c2',
      code: '6007',
      name: 'College 2',
      homeUniversity: 'SPPU',
      isAutonomous: false,
      branches: [{
        id: 'b2',
        name: 'Information Technology',
        choiceCode: '600724510',
        historicalCutoffs: {
          '2025-26': { OPEN_H: { r1: 90.0 } }
        },
        cutoffs: { OPEN_H: { r1: 90.0 } }
      }]
    }
  ];

  it('marks choice at position #1 with isAutoFreezeRisk=true regardless of whether it is ambitious, moderate, or safe', () => {
    const res = generateAutoBalancedChoiceList({
      percentile: 90.0,
      category: 'OPEN',
      homeUniversity: 'SPPU',
      targetChoiceCount: 10,
      collegesSource: mockColleges
    });

    expect(res.choices.length).toBeGreaterThan(0);
    expect(res.choices[0].preferenceNumber).toBe(1);
    expect(res.choices[0].isAutoFreezeRisk).toBe(true);
    if (res.choices.length > 1) {
      expect(res.choices[1].isAutoFreezeRisk).toBe(false);
    }
  });
});

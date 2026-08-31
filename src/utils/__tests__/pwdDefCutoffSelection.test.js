import { describe, it, expect } from 'vitest';
import { calculateEligibility } from '../matchingEngine.js';

describe('PWD and DEF Quota Selection', () => {
  const mockCollege = {
    id: 'c1',
    code: '6006',
    name: 'Government College of Engineering',
    homeUniversity: 'SPPU',
    isAutonomous: false,
    branches: [{
      id: 'b1',
      name: 'Mechanical Engineering',
      choiceCode: '600661210',
      pwdSeats: 2,
      defSeats: 2,
      historicalCutoffs: {
        '2025-26': {
          OPEN_H: { r1: 88.0 },
          PWD: { r1: 52.0 },
          DEF: { r1: 65.0 }
        }
      },
      cutoffs: {
        OPEN_H: { r1: 88.0 },
        PWD: { r1: 52.0 },
        DEF: { r1: 65.0 }
      }
    }]
  };

  it('generates PWD prediction row when isPWD=true', () => {
    const results = calculateEligibility({
      percentile: 60.0,
      category: 'OPEN',
      homeUniversity: 'SPPU',
      isPWD: true,
      collegesSource: [mockCollege]
    });

    const pwdRow = results.find(r => r.categoryTested === 'PWD');
    expect(pwdRow).toBeDefined();
    expect(pwdRow.activeCutoff).toBe(52.0);
    expect(pwdRow.classification).toBe('safe');
  });

  it('generates DEF prediction row when isDEF=true', () => {
    const results = calculateEligibility({
      percentile: 60.0,
      category: 'OPEN',
      homeUniversity: 'SPPU',
      isDEF: true,
      collegesSource: [mockCollege]
    });

    const defRow = results.find(r => r.categoryTested === 'DEF');
    expect(defRow).toBeDefined();
    expect(defRow.activeCutoff).toBe(65.0);
    expect(defRow.classification).toBe('ambitious');
  });
});

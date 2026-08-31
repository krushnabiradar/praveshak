import { describe, it, expect } from 'vitest';
import { calculateEligibility, resolveHOSSuffix, buildCategoryKey } from '../matchingEngine.js';

describe('H/O/S Cutoff Dimension Separation', () => {
  const mockNonAutonomousCollege = {
    id: 'c1',
    code: '6175',
    name: 'Pimpri Chinchwad College of Engineering',
    homeUniversity: 'SPPU',
    isAutonomous: false,
    branches: [{
      id: 'b1',
      name: 'Computer Engineering',
      choiceCode: '617524510',
      historicalCutoffs: {
        '2025-26': {
          OPEN_H: { r1: 98.5 },
          OPEN_O: { r1: 94.0 },
          OPEN_S: { r1: 96.0 },
        }
      },
      cutoffs: {
        OPEN_H: { r1: 98.5 },
        OPEN_O: { r1: 94.0 },
        OPEN_S: { r1: 96.0 },
      }
    }]
  };

  const mockAutonomousCollege = {
    id: 'c2',
    code: '6006',
    name: 'COEP Technological University',
    homeUniversity: 'SPPU',
    isAutonomous: true,
    branches: [{
      id: 'b2',
      name: 'Computer Engineering',
      choiceCode: '600624510',
      historicalCutoffs: {
        '2025-26': {
          OPEN_S: { r1: 99.0 },
        }
      },
      cutoffs: {
        OPEN_S: { r1: 99.0 },
      }
    }]
  };

  it('correctly resolves Home University (H) for matching HU student in non-autonomous college', () => {
    const suffix = resolveHOSSuffix('SPPU', 'SPPU', false);
    expect(suffix).toBe('H');
    expect(buildCategoryKey('OPEN', false, false, suffix)).toBe('OPEN_H');

    const results = calculateEligibility({
      percentile: 95.0,
      category: 'OPEN',
      homeUniversity: 'SPPU',
      collegesSource: [mockNonAutonomousCollege]
    });

    expect(results.length).toBeGreaterThan(0);
    expect(results[0].activeCutoff).toBe(98.5);
    expect(results[0].classification).toBe('ambitious');
  });

  it('correctly resolves Other-than-Home University (O) for non-matching HU student in non-autonomous college', () => {
    const suffix = resolveHOSSuffix('MU', 'SPPU', false);
    expect(suffix).toBe('O');
    expect(buildCategoryKey('OPEN', false, false, suffix)).toBe('OPEN_O');

    const results = calculateEligibility({
      percentile: 95.0,
      category: 'OPEN',
      homeUniversity: 'MU',
      collegesSource: [mockNonAutonomousCollege]
    });

    expect(results.length).toBeGreaterThan(0);
    expect(results[0].activeCutoff).toBe(94.0);
    expect(results[0].classification).toBe('moderate'); // diff = 95 - 94 = 1.0 (Target: +/- 3.0%)
  });

  it('resolves State Level (S) for autonomous institutes', () => {
    const suffix = resolveHOSSuffix('SPPU', 'SPPU', true);
    expect(suffix).toBe('S');

    const results = calculateEligibility({
      percentile: 95.0,
      category: 'OPEN',
      homeUniversity: 'SPPU',
      collegesSource: [mockAutonomousCollege]
    });

    expect(results.length).toBeGreaterThan(0);
    expect(results[0].activeCutoff).toBe(99.0);
    expect(results[0].seatCode).toBe('GOPENS');
  });
});

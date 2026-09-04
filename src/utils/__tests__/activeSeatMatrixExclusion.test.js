import { describe, it, expect } from 'vitest';
import { calculateEligibility } from '../matchingEngine';
import { generateAutoBalancedChoiceList } from '../autoBalancer';
import { blendCutoff } from '../blendEngine';

describe('Active Seat Matrix (activeInCurrentSeatMatrix) & Obsolete Choice Lifecycle', () => {
  const mockColleges = [
    {
      _id: 'col-coep-active',
      code: '16006',
      name: 'COEP Technological University, Pune',
      city: 'Pune',
      region: 'pune',
      homeUniversity: 'SPPU',
      type: 'Government Autonomous',
      activeYear: '2026-27',
      activeInSeatMatrix: true,
      activeInCurrentSeatMatrix: true,
      seatMatrixYear: '2026-27',
      branches: [
        {
          choiceCode: '1600624210',
          tfwsChoiceCode: '1600624211T',
          name: 'Computer Engineering',
          intake: 120,
          tfwsSeats: 6,
          activeYear: '2026-27',
          activeInSeatMatrix: true,
          activeInCurrentSeatMatrix: true,
          seatMatrixYear: '2026-27',
          cutoffs: {
            OPEN_S: { r1: 99.45, r1_rank: 210, r2: 99.30, r3: 99.20 },
            TFWS: { r1: 99.70, r1_rank: 95 }
          },
          historicalCutoffs: {
            '2026-27': { OPEN_S: { r1: 99.45, r1_rank: 210 } },
            '2025-26': { OPEN_S: { r1: 99.35, r1_rank: 230 } },
            '2024-25': { OPEN_S: { r1: 99.20, r1_rank: 260 } }
          }
        },
        {
          choiceCode: '600624510',
          name: 'Computer Engineering (Old Code - Closed/Renamed)',
          intake: 0,
          activeInSeatMatrix: false,
          activeInCurrentSeatMatrix: false,
          cutoffs: {
            OPEN_S: { r1: 99.10 }
          }
        }
      ]
    },
    {
      _id: 'col-obsolete-institute',
      code: '9999',
      name: 'Defunct Engineering Institute, Pune',
      city: 'Pune',
      region: 'pune',
      homeUniversity: 'SPPU',
      activeInSeatMatrix: false,
      activeInCurrentSeatMatrix: false,
      branches: [
        {
          choiceCode: '999912310',
          name: 'Mechanical Engineering',
          activeInSeatMatrix: false,
          activeInCurrentSeatMatrix: false,
          cutoffs: { OPEN_S: { r1: 75.0 } }
        }
      ]
    }
  ];

  it('matchingEngine excludes obsolete/discontinued branch codes and inactive colleges', () => {
    const results = calculateEligibility({
      percentile: 99.5,
      category: 'OPEN',
      gender: 'General',
      university: 'SPPU',
      collegesSource: mockColleges
    });

    const choiceCodes = results.map(r => r.choiceCode);
    expect(choiceCodes).toContain('1600624210');
    expect(choiceCodes).not.toContain('600624510');
    expect(choiceCodes).not.toContain('999912310');

    const activeBranch = results.find(r => r.choiceCode === '1600624210');
    expect(activeBranch.activeInCurrentSeatMatrix).toBe(true);
    expect(activeBranch.activeInSeatMatrix).toBe(true);
    expect(activeBranch.seatMatrixYear).toBe('2026-27');
  });

  it('active branch retains multi-year historical cutoffs for trend modeling and odds calculation', () => {
    const results = calculateEligibility({
      percentile: 99.5,
      category: 'OPEN',
      gender: 'General',
      university: 'SPPU',
      collegesSource: mockColleges
    });

    const coepChoice = results.find(r => r.choiceCode === '1600624210');
    expect(coepChoice).toBeDefined();
    expect(coepChoice.yearsOfData).toBeGreaterThanOrEqual(3);
    expect(coepChoice.yearlyHistory.length).toBeGreaterThanOrEqual(3);

    // Blended cutoff should combine 2026-27 (50%), 2025-26 (30%), 2024-25 (20%)
    // 99.45*0.5 + 99.35*0.3 + 99.20*0.2 = 49.725 + 29.805 + 19.84 = 99.37
    expect(coepChoice.blendedCutoff).toBeCloseTo(99.37, 1);
  });

  it('autoBalancer excludes obsolete choices and outputs only active seat matrix branches', () => {
    const result = generateAutoBalancedChoiceList({
      percentile: 99.5,
      category: 'OPEN',
      gender: 'General',
      targetBranches: ['cs'],
      targetChoiceCount: 10,
      collegesSource: mockColleges
    });

    expect(result.choices.length).toBeGreaterThan(0);
    const codes = result.choices.map(c => c.choiceCode);
    expect(codes).toContain('1600624210');
    expect(codes).not.toContain('600624510');
    expect(codes).not.toContain('999912310');
  });
});

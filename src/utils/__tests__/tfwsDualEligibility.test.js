import { describe, it, expect } from 'vitest';
import { calculateEligibility } from '../matchingEngine.js';

describe('TFWS Dual-Eligibility Validation', () => {
  const mockCollege = {
    id: 'c1',
    code: '6175',
    name: 'Government College of Engineering',
    homeUniversity: 'SPPU',
    isAutonomous: false,
    branches: [{
      id: 'b1',
      name: 'Computer Engineering',
      choiceCode: '617524510',
      tfwsChoiceCode: '617524510T',
      tfwsSeats: 3,
      historicalCutoffs: {
        '2025-26': {
          OPEN_H: { r1: 90.0 },
          TFWS: { r1: 97.5 }
        }
      },
      cutoffs: {
        OPEN_H: { r1: 90.0 },
        TFWS: { r1: 97.5 }
      }
    }]
  };

  it('produces both regular category and TFWS prediction rows when isTFWS is enabled', () => {
    const results = calculateEligibility({
      percentile: 94.0,
      category: 'OPEN',
      homeUniversity: 'SPPU',
      isTFWS: true,
      collegesSource: [mockCollege]
    });

    expect(results.length).toBe(2);

    const tfwsRow = results.find(r => r.isTFWSRow);
    const regularRow = results.find(r => !r.isTFWSRow);

    expect(tfwsRow).toBeDefined();
    expect(regularRow).toBeDefined();

    expect(tfwsRow.choiceCode).toBe('617524510T');
    expect(tfwsRow.activeCutoff).toBe(97.5);
    expect(tfwsRow.classification).toBe('ambitious'); // diff = 94.0 - 97.5 = -3.5 ( < -3.0 => ambitious )

    expect(regularRow.choiceCode).toBe('617524510');
    expect(regularRow.activeCutoff).toBe(90.0);
    expect(regularRow.classification).toBe('safe'); // diff = 94.0 - 90.0 = +4.0 ( > 3.0 => safe )
  });
});

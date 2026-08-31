import { describe, it, expect } from 'vitest';
import { getCanonicalBranchKey } from '../dynamicFilters.js';
import { matchesCollegeAlias } from '../collegeAliases.js';
import { generateAutoBalancedChoiceList } from '../autoBalancer.js';
import { calculateEligibility } from '../matchingEngine.js';

describe('Exact PDF Leading Zero Support (5-digit Inst Codes & 10-char Choice Codes)', () => {
  const mockPdfCollege = {
    id: 'c-06006',
    code: '06006',
    name: 'College of Engineering, Pune',
    shortName: 'COEP',
    homeUniversity: 'SPPU',
    region: 'pune',
    city: 'Pune',
    type: 'Government Autonomous',
    isAutonomous: true,
    isTopPick: true,
    branches: [
      {
        id: 'b-comp',
        name: 'Computer Engineering',
        choiceCode: '0600624510',
        tfwsChoiceCode: '0600624510T',
        tfwsSeats: 3,
        intake: 60,
        historicalCutoffs: {
          '2025-26': {
            OPEN_S: { r1: 99.8 },
            OPEN_H: { r1: 99.8 },
            TFWS: { r1: 99.95 }
          }
        },
        cutoffs: {
          OPEN_S: { r1: 99.8 },
          OPEN_H: { r1: 99.8 },
          TFWS: { r1: 99.95 }
        }
      },
      {
        id: 'b-civil',
        name: 'Civil Engineering',
        choiceCode: '0600619110',
        tfwsChoiceCode: '0600619110T',
        tfwsSeats: 3,
        intake: 60,
        historicalCutoffs: {
          '2025-26': {
            OPEN_S: { r1: 92.5 },
            OPEN_H: { r1: 92.5 }
          }
        },
        cutoffs: {
          OPEN_S: { r1: 92.5 },
          OPEN_H: { r1: 92.5 }
        }
      }
    ]
  };

  it('determines canonical branch key accurately from 10-character choice codes with leading zero', () => {
    expect(getCanonicalBranchKey('Computer Engineering', '0600624510')).toBe('computer_engg');
    expect(getCanonicalBranchKey('Civil Engineering', '0600619110')).toBe('civil');
    expect(getCanonicalBranchKey('Information Technology', '0617524610')).toBe('it');
  });

  it('matches college aliases and searches seamlessly for 5-digit code or alias', () => {
    expect(matchesCollegeAlias('06006', 'COEP Pune', '6006')).toBe(true);
    expect(matchesCollegeAlias('06006', 'COEP Pune', '06006')).toBe(true);
    expect(matchesCollegeAlias('06006', 'College of Engineering Pune', 'coep')).toBe(true);
  });

  it('preserves exact 10-character choice codes during eligibility calculation', () => {
    const results = calculateEligibility({
      percentile: 95.0,
      category: 'OPEN',
      homeUniversity: 'SPPU',
      isTFWS: true,
      collegesSource: [mockPdfCollege]
    });

    const compTfws = results.find(r => r.choiceCode === '0600624510T');
    const compReg = results.find(r => r.choiceCode === '0600624510');
    const civilReg = results.find(r => r.choiceCode === '0600619110');

    expect(compTfws).toBeDefined();
    expect(compReg).toBeDefined();
    expect(civilReg).toBeDefined();
    expect(compTfws.collegeCode).toBe('06006');
  });

  it('preserves 10-character choice codes and pairs TFWS properly in auto-balancer', () => {
    const balanced = generateAutoBalancedChoiceList({
      percentile: 95.0,
      category: 'OPEN',
      homeUniversity: 'SPPU',
      targetChoiceCount: 10,
      isTFWS: true,
      enableTfwsPairing: true,
      collegesSource: [mockPdfCollege]
    });

    expect(balanced.choices.length).toBeGreaterThan(0);
    const codes = balanced.choices.map(c => c.choiceCode);
    expect(codes).toContain('0600624510');
    expect(codes).toContain('0600619110');
  });

  it('correctly prioritizes pinned target colleges when code is 4-digit or 5-digit format', () => {
    const balancedWith4DigitPin = generateAutoBalancedChoiceList({
      percentile: 95.0,
      category: 'OPEN',
      homeUniversity: 'SPPU',
      targetColleges: [{ code: '6006', shortName: 'COEP' }],
      sequencingStrategy: 'college_first',
      collegesSource: [mockPdfCollege]
    });

    expect(balancedWith4DigitPin.choices.length).toBeGreaterThan(0);
    expect(balancedWith4DigitPin.choices[0].collegeCode).toBe('06006');
  });
});

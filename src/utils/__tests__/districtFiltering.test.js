import { describe, it, expect } from 'vitest';
import { isDistrictMatch, extractDynamicDistricts } from '../dynamicFilters.js';
import { generateAutoBalancedChoiceList } from '../autoBalancer.js';

const mockColleges = [
  {
    code: '6006',
    name: 'College of Engineering, Pune (COEP)',
    city: 'Pune',
    homeUniversity: 'SPPU',
    region: 'pune',
    isTopPick: true,
    stars: 5,
    type: 'Autonomous',
    branches: [
      { choiceCode: '600624510', name: 'Computer Engineering', cutoffs: { GOPENH: 99.8, GOPENS: 99.8, TFWS: 99.9 } },
      { choiceCode: '600624610', name: 'Information Technology', cutoffs: { GOPENH: 99.5, GOPENS: 99.5, TFWS: 99.7 } }
    ]
  },
  {
    code: '6175',
    name: 'Pimpri Chinchwad College of Engineering, Nigdi, Pune',
    city: 'Pimpri-Chinchwad',
    homeUniversity: 'SPPU',
    region: 'pune',
    isTopPick: true,
    stars: 4.8,
    type: 'Autonomous',
    branches: [
      { choiceCode: '617524510', name: 'Computer Engineering', cutoffs: { GOPENH: 98.6, GOPENS: 98.6, TFWS: 99.0 } },
      { choiceCode: '617524610', name: 'Information Technology', cutoffs: { GOPENH: 98.2, GOPENS: 98.2, TFWS: 98.7 } }
    ]
  },
  {
    code: '5121',
    name: 'K. K. Wagh Institute of Engineering Education and Research, Nashik',
    city: 'Nashik',
    homeUniversity: 'SPPU',
    region: 'nashik',
    isTopPick: true,
    stars: 4.5,
    type: 'Autonomous',
    branches: [
      { choiceCode: '512124510', name: 'Computer Engineering', cutoffs: { GOPENH: 96.5, GOPENS: 96.5, TFWS: 97.2 } }
    ]
  },
  {
    code: '5139',
    name: 'Pravara Rural Engineering College, Loni, Ahmednagar',
    city: 'Ahmednagar',
    homeUniversity: 'SPPU',
    region: 'pune',
    isTopPick: false,
    stars: 4.0,
    type: 'Private',
    branches: [
      { choiceCode: '513924510', name: 'Computer Engineering', cutoffs: { GOPENH: 82.5, GOPENS: 82.5, TFWS: 88.0 } }
    ]
  },
  {
    code: '3012',
    name: 'Veermata Jijabai Technological Institute (VJTI), Matunga, Mumbai',
    city: 'Mumbai',
    homeUniversity: 'MU',
    region: 'mumbai',
    isTopPick: true,
    stars: 5,
    type: 'Autonomous',
    branches: [
      { choiceCode: '301224510', name: 'Computer Engineering', cutoffs: { GOPENH: 99.9, GOPENS: 99.9, TFWS: 99.95 } }
    ]
  }
];

describe('District Filtering & Matching Engine', () => {
  it('correctly matches colleges to target districts', () => {
    expect(isDistrictMatch(mockColleges[0], ['pune'])).toBe(true);
    expect(isDistrictMatch(mockColleges[0], ['nashik'])).toBe(false);
    expect(isDistrictMatch(mockColleges[2], ['nashik'])).toBe(true);
    expect(isDistrictMatch(mockColleges[2], ['pune'])).toBe(false);
    expect(isDistrictMatch(mockColleges[3], ['ahmednagar'])).toBe(true);
  });

  it('extracts dynamic districts per university correctly', () => {
    const sppuDistricts = extractDynamicDistricts(mockColleges, 'SPPU');
    expect(sppuDistricts.find(d => d.id === 'pune')?.collegeCount).toBe(2);
    expect(sppuDistricts.find(d => d.id === 'nashik')?.collegeCount).toBe(1);
    expect(sppuDistricts.find(d => d.id === 'ahmednagar')?.collegeCount).toBe(1);
  });

  it('locks auto-balancer strictly to selected districts', () => {
    const result = generateAutoBalancedChoiceList({
      percentile: 98.0,
      category: 'OPEN',
      homeUniversity: 'SPPU',
      targetDistricts: ['pune'],
      strictLocation: true,
      collegesSource: mockColleges
    });

    result.choices.forEach(choice => {
      expect(isDistrictMatch(choice, ['pune'])).toBe(true);
      expect(choice.city.toLowerCase()).not.includes('nashik');
      expect(choice.city.toLowerCase()).not.includes('mumbai');
    });
  });
});

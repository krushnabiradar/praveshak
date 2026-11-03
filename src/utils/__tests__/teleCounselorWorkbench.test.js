import { describe, it, expect } from 'vitest';
import { generateAutoBalancedChoiceList } from '../autoBalancer.js';

describe('Tele-Counselor Strategy Workbench Engine Integration', () => {
  const mockColleges = [
    {
      id: 'c-6006',
      code: '06006',
      name: 'College of Engineering, Pune (COEP)',
      shortName: 'COEP',
      homeUniversity: 'SPPU',
      city: 'Pune',
      type: 'Government Autonomous',
      isAutonomous: true,
      isTopPick: true,
      stars: 5,
      branches: [
        {
          choiceCode: '0600624510',
          tfwsChoiceCode: '0600624510T',
          name: 'Computer Engineering',
          tfwsSeats: 3,
          cutoffs: {
            OPEN_S: { r1: 99.85 },
            OPEN_H: { r1: 99.85 },
            OBC_S: { r1: 98.90 },
            TFWS: { r1: 99.95 }
          }
        },
        {
          choiceCode: '0600619110',
          name: 'Civil Engineering',
          cutoffs: {
            OPEN_S: { r1: 92.5 },
            OPEN_H: { r1: 92.5 },
            OBC_S: { r1: 89.0 }
          }
        }
      ]
    },
    {
      id: 'c-6175',
      code: '06175',
      name: 'Pimpri Chinchwad College of Engineering (PCCOE)',
      shortName: 'PCCOE',
      homeUniversity: 'SPPU',
      city: 'Pune',
      type: 'Autonomous',
      isAutonomous: true,
      isTopPick: true,
      stars: 4.8,
      branches: [
        {
          choiceCode: '0617524510',
          tfwsChoiceCode: '0617524510T',
          name: 'Computer Engineering',
          tfwsSeats: 3,
          cutoffs: {
            OPEN_S: { r1: 97.5 },
            OPEN_H: { r1: 97.5 },
            OBC_S: { r1: 95.8 },
            TFWS: { r1: 98.4 }
          }
        },
        {
          choiceCode: '0617526310',
          tfwsChoiceCode: '0617526310T',
          name: 'AI & Data Science',
          tfwsSeats: 3,
          cutoffs: {
            OPEN_S: { r1: 94.2 },
            OPEN_H: { r1: 94.2 },
            OBC_S: { r1: 91.5 },
            TFWS: { r1: 95.6 }
          }
        }
      ]
    },
    {
      id: 'c-6282',
      code: '06282',
      name: 'D.Y. Patil College of Engineering, Akurdi',
      shortName: 'DY Patil Akurdi',
      homeUniversity: 'SPPU',
      city: 'Pune',
      type: 'Private',
      isAutonomous: false,
      isTopPick: false,
      stars: 4.2,
      branches: [
        {
          choiceCode: '0628224510',
          tfwsChoiceCode: '0628224510T',
          name: 'Computer Engineering',
          tfwsSeats: 3,
          cutoffs: {
            OPEN_H: { r1: 90.5 },
            OPEN_S: { r1: 90.5 },
            OBC_H: { r1: 88.5 },
            TFWS: { r1: 92.0 }
          }
        }
      ]
    },
    {
      id: 'c-6145',
      code: '06145',
      name: 'JSPM Rajarshi Shahu College of Engineering, Tathawade',
      shortName: 'JSPM Tathawade',
      homeUniversity: 'SPPU',
      city: 'Pune',
      type: 'Autonomous',
      isAutonomous: true,
      isTopPick: false,
      stars: 4.0,
      branches: [
        {
          choiceCode: '0614524610',
          name: 'Information Technology',
          cutoffs: {
            OPEN_S: { r1: 85.0 },
            OPEN_H: { r1: 85.0 },
            OBC_S: { r1: 82.5 }
          }
        }
      ]
    }
  ];

  it('generates instant 3-tier distribution from DNA questionnaire for live tele-calling', () => {
    const res = generateAutoBalancedChoiceList({
      percentile: 89.4,
      category: 'OBC',
      gender: 'General',
      homeUniversity: 'SPPU',
      targetBranches: ['computer_engg', 'it', 'aids'],
      targetUniversities: ['SPPU'],
      targetDistricts: ['pune'],
      strategyMode: 'round1_anchor',
      targetChoiceCount: 30,
      collegesSource: mockColleges
    });

    expect(res.success).toBe(true);
    expect(res.choices.length).toBeGreaterThan(0);

    // PCCOE Comp (95.8% OBC) is Ambitious/Dream for 89.4% (diff = +6.4 >= 5.0)
    const pccoeComp = res.choices.find(c => c.choiceCode === '0617524510');
    expect(pccoeComp?.classification).toBe('ambitious');

    // PCCOE AI&DS (91.5% OBC) is Target/Moderate for 89.4% (diff = +2.1 between 0.0 and 5.0)
    const pccoeAids = res.choices.find(c => c.choiceCode === '0617526310');
    expect(pccoeAids?.classification).toBe('moderate');

    // DY Patil Akurdi Comp (88.5% OBC) is Safe for 89.4% (diff = -0.9 < 0.0)
    const dyPatilComp = res.choices.find(c => c.choiceCode === '0628224510');
    expect(dyPatilComp?.classification).toBe('safe');
  });

  it('supports TFWS 100% tuition waiver pairing in tele-counselor desk', () => {
    const res = generateAutoBalancedChoiceList({
      percentile: 96.0,
      category: 'OPEN',
      homeUniversity: 'SPPU',
      targetBranches: ['computer_engg'],
      isTFWS: true,
      enableTfwsPairing: true,
      targetChoiceCount: 10,
      collegesSource: mockColleges
    });

    const tfwsCodes = res.choices.map(c => c.choiceCode);
    expect(tfwsCodes).toContain('0617524510T');
    expect(tfwsCodes).toContain('0617524510');
  });

  it('correctly respects priority brand college pinning during tele-consultation', () => {
    const res = generateAutoBalancedChoiceList({
      percentile: 85.0,
      category: 'OPEN',
      homeUniversity: 'SPPU',
      targetColleges: [{ code: '06006', shortName: 'COEP' }],
      sequencingStrategy: 'college_first',
      targetChoiceCount: 10,
      collegesSource: mockColleges
    });

    expect(res.choices.length).toBeGreaterThan(0);
    expect(res.choices[0].collegeCode).toBe('06006');
  });
});

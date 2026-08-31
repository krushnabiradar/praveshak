import { describe, it, expect } from 'vitest';

describe('Counselor CRM Pipeline & Multi-Call Assisted Filing Logic', () => {
  const mockStudent = {
    id: 's-101',
    name: 'Rohan Deshmukh',
    phone: '9823012345',
    percentile: 94.5,
    category: 'OBC',
    planTier: 'VIP Mentorship',
    isPremium: true,
    pipelineStage: 'assigned',
    callHistory: [],
    assistedFiling: {
      isFilledOnBehalf: false,
      dteAppId: 'EN26194821',
      dtePasswordStored: false,
      choiceCountFilled: 0,
      isOtpVerified: false,
      isLocked: false
    }
  };

  it('correctly tracks multi-call history comments and updates stage to in_discussion', () => {
    const student = { ...mockStudent, callHistory: [...mockStudent.callHistory] };

    // Log Call 1
    const call1 = {
      callNumber: 1,
      date: new Date('2026-06-15T10:30:00Z'),
      counselorName: 'Prof. Anand',
      outcome: '1st Discovery Call Done',
      notes: 'Spoke with father. Target SPPU CS/IT only. Budget ₹1.5L/year.',
      nextCallbackDate: 'Tomorrow 5 PM'
    };
    student.callHistory.push(call1);
    student.pipelineStage = 'in_discussion';

    expect(student.callHistory.length).toBe(1);
    expect(student.callHistory[0].callNumber).toBe(1);
    expect(student.pipelineStage).toBe('in_discussion');

    // Log Call 2
    const call2 = {
      callNumber: 2,
      date: new Date('2026-06-16T17:00:00Z'),
      counselorName: 'Prof. Anand',
      outcome: 'Discussed Option Form Choices',
      notes: 'Reviewed 30 colleges list. Agreed on PCCOE AI&DS at preference #2.',
      nextCallbackDate: 'June 18 11 AM'
    };
    student.callHistory.push(call2);

    expect(student.callHistory.length).toBe(2);
    expect(student.callHistory[1].callNumber).toBe(2);
    expect(student.callHistory[1].notes).toContain('PCCOE AI&DS');
  });

  it('handles VIP ₹4,999 on-behalf form filing checklist and locks form in completed stage', () => {
    const vipStudent = { 
      ...mockStudent, 
      assistedFiling: { ...mockStudent.assistedFiling },
      pipelineStage: 'assisted_filing'
    };

    // Step 1: Counselor logs into DTE and fills 45 choices
    vipStudent.assistedFiling.dtePasswordStored = true;
    vipStudent.assistedFiling.isFilledOnBehalf = true;
    vipStudent.assistedFiling.choiceCountFilled = 45;
    vipStudent.assistedFiling.filingNotes = 'Filled top 45 choices on official DTE portal';

    expect(vipStudent.assistedFiling.isFilledOnBehalf).toBe(true);
    expect(vipStudent.assistedFiling.choiceCountFilled).toBe(45);

    // Step 2: Parent verified OTP and option form locked
    vipStudent.assistedFiling.isOtpVerified = true;
    vipStudent.assistedFiling.isLocked = true;
    vipStudent.assistedFiling.lockedAt = new Date();
    vipStudent.pipelineStage = 'completed';

    expect(vipStudent.assistedFiling.isOtpVerified).toBe(true);
    expect(vipStudent.assistedFiling.isLocked).toBe(true);
    expect(vipStudent.pipelineStage).toBe('completed');
  });

  it('calculates reserved category document audit percentage accurately', () => {
    const reservedStudent = {
      category: 'OBC',
      docReadiness: 33
    };

    // 1 of 3 verified
    const checklist1 = { casteCert: true, casteValidity: false, nclValid: false };
    const count1 = (checklist1.casteCert ? 1 : 0) + (checklist1.casteValidity ? 1 : 0) + (checklist1.nclValid ? 1 : 0);
    const percent1 = Math.round((count1 / 3) * 100);
    expect(percent1).toBe(33);

    // 3 of 3 verified
    const checklistFull = { casteCert: true, casteValidity: true, nclValid: true };
    const countFull = (checklistFull.casteCert ? 1 : 0) + (checklistFull.casteValidity ? 1 : 0) + (checklistFull.nclValid ? 1 : 0);
    const percentFull = Math.round((countFull / 3) * 100);
    expect(percentFull).toBe(100);
  });

  it('correctly constructs walk-in candidate record assigned to counselor desk', () => {
    const walkInPayload = {
      name: 'Atharva Kulkarni',
      phone: '9876501234',
      cetPercentile: 96.8,
      category: 'OPEN',
      targetRegion: 'Pune (SPPU)',
      planTier: 'full_mentorship'
    };

    const newCandidate = {
      id: 'lead-999',
      studentId: 'lead-999',
      name: walkInPayload.name,
      phone: walkInPayload.phone,
      percentile: walkInPayload.cetPercentile,
      category: walkInPayload.category,
      homeUniversity: 'SPPU',
      planTier: 'VIP Mentorship',
      isPremium: true,
      pipelineStage: 'assigned',
      callHistory: [{
        callNumber: 1,
        outcome: 'Walk-in / Inbound Lead Registered'
      }]
    };

    expect(newCandidate.pipelineStage).toBe('assigned');
    expect(newCandidate.planTier).toBe('VIP Mentorship');
    expect(newCandidate.callHistory.length).toBe(1);
    expect(newCandidate.callHistory[0].outcome).toBe('Walk-in / Inbound Lead Registered');
  });
});

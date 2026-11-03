import { ChoiceList } from '../models/ChoiceList.js';
import { User } from '../models/User.js';

export const getMyChoiceList = async (req, res) => {
  try {
    let choiceList = await ChoiceList.findOne({ student: req.user._id });
    if (!choiceList) {
      choiceList = new ChoiceList({
        student: req.user._id,
        choices: [],
        totalChoices: 0
      });
      await choiceList.save();
    }
    return res.json({ success: true, data: choiceList });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const saveChoiceList = async (req, res) => {
  try {
    const { 
      choices = [], 
      roundNumber = 1,
      targetUniversities = [],
      targetDistricts = [],
      strictLocation = true,
      targetBranches = [],
      strategyMode = 'round1_anchor',
      sequencingStrategy = 'branch_first',
      dnaMetadata = {}
    } = req.body;

    // Analyze Auto-Freeze Risk
    let dreamPref1Risk = false;
    let safeCount = 0;
    let moderateCount = 0;
    let ambitiousCount = 0;

    const formattedChoices = (choices || []).map((c, idx) => {
      const prefNum = idx + 1;
      let cls = 'moderate';
      const rawCls = String(c.classification || c.type || '').toLowerCase();
      if (rawCls.includes('safe')) cls = 'safe';
      else if (rawCls.includes('ambitious') || rawCls.includes('dream')) cls = 'ambitious';
      else if (rawCls.includes('moderate') || rawCls.includes('target')) cls = 'moderate';

      const isSafe = cls === 'safe';
      if (isSafe) safeCount++;
      else if (cls === 'moderate') moderateCount++;
      else ambitiousCount++;

      // Auto-Freeze risk check: If #1 preference is a 100% guaranteed safe choice that student might regret auto-freezing
      const isRisk = prefNum === 1 && isSafe;
      if (isRisk) dreamPref1Risk = true;

      return {
        ...c,
        preferenceNumber: prefNum,
        collegeCode: String(c.collegeCode || c.code || '6000'),
        collegeName: c.collegeName || c.shortName || 'Engineering Institute',
        branchName: c.branchName || 'Engineering Branch',
        canonicalBranch: c.canonicalBranch || '',
        choiceCode: String(c.choiceCode || `${c.collegeCode || '6000'}10110`),
        tfwsChoiceCode: c.tfwsChoiceCode || '',
        city: c.city || c.region || '',
        district: c.district || '',
        homeUniversity: c.homeUniversity || c.uni || '',
        isTopPick: Boolean(c.isTopPick),
        stars: Number(c.stars || 0),
        cutoff: c.cutoff || c.r1Cutoff || '-',
        r1Cutoff: c.r1Cutoff || c.cutoff || '-',
        classification: cls,
        isAutoFreezeRisk: isRisk
      };
    });

    const studentId = req.user?._id || req.user?.id;
    if (!studentId) {
      // Guest or unauthenticated session: return analysis directly without database block
      return res.json({
        success: true,
        message: 'Choice list analyzed in local session mode.',
        data: {
          choices: formattedChoices,
          totalChoices: formattedChoices.length,
          roundNumber,
          targetUniversities,
          targetDistricts,
          strictLocation,
          targetBranches,
          strategyMode,
          sequencingStrategy,
          dnaMetadata,
          autoFreezeAnalysis: {
            isSafe: !dreamPref1Risk,
            dreamPreference1Risk: dreamPref1Risk,
            safeChoicesCount: safeCount,
            moderateChoicesCount: moderateCount,
            ambitiousChoicesCount: ambitiousCount,
            overallScore: Math.min(100, Math.max(60, 95 - (dreamPref1Risk ? 25 : 0)))
          }
        }
      });
    }

    const updatedChoiceList = await ChoiceList.findOneAndUpdate(
      { student: studentId },
      {
        $set: {
          student: studentId,
          choices: formattedChoices,
          totalChoices: formattedChoices.length,
          roundNumber: roundNumber,
          targetUniversities,
          targetDistricts,
          strictLocation,
          targetBranches,
          strategyMode,
          sequencingStrategy,
          dnaMetadata,
          autoFreezeAnalysis: {
            isSafe: !dreamPref1Risk,
            dreamPreference1Risk: dreamPref1Risk,
            safeChoicesCount: safeCount,
            moderateChoicesCount: moderateCount,
            ambitiousChoicesCount: ambitiousCount,
            overallScore: Math.min(100, Math.max(60, 95 - (dreamPref1Risk ? 25 : 0)))
          }
        }
      },
      {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true
      }
    );

    // Also sync the strategy to the user's live profile DNA
    await User.findByIdAndUpdate(studentId, {
      $set: {
        'studentProfile.strategyMode': strategyMode,
        'studentProfile.sequencingStrategy': sequencingStrategy
      }
    }).catch(() => {});

    return res.json({
      success: true,
      message: 'Choice list saved and analyzed successfully.',
      data: updatedChoiceList
    });
  } catch (error) {
    console.error('[!] Save Choice List Error:', error);
    return res.status(500).json({ success: false, message: error.message || 'Error saving choice list' });
  }
};

export const submitForReview = async (req, res) => {
  try {
    const choiceList = await ChoiceList.findOne({ student: req.user._id });
    if (!choiceList || choiceList.choices.length === 0) {
      return res.status(400).json({ success: false, message: 'Choice list is empty. Add options before submitting.' });
    }

    choiceList.auditStatus = 'submitted_for_review';
    await choiceList.save();

    return res.json({
      success: true,
      message: 'Option form successfully queued for certified counselor audit.',
      data: choiceList
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

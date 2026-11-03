import { College } from '../models/College.js';

export const getColleges = async (req, res) => {
  try {
    const { region, university, district, city, search, limit = 1000, includeInactive, includeFullHistory } = req.query;

    let query = {};
    if (university && university !== 'all') {
      query.homeUniversity = new RegExp(`^${university}$`, 'i');
    }

    if (city && city !== 'all') {
      query.city = new RegExp(city, 'i');
    }

    if (district && district !== 'all') {
      const dist = district.toLowerCase().trim();
      if (dist === 'pune') {
        query.city = /pune|pimpri|chinchwad|pcmc|haveli|baramati|lonavala|akurdi|wakad|tathawade|bhosari|wagholi|hadapsar|narhe|lavale|kothrud|karvenagar/i;
      } else if (dist === 'nashik') {
        query.city = /nashik|sinnar|yeola|malegaon/i;
      } else if (dist === 'ahmednagar' || dist === 'ahilyanagar') {
        query.city = /ahmednagar|ahilyanagar|sangamner|kopargaon|loni|pravara|shrirampur/i;
      } else if (dist === 'mumbai_urban' || dist === 'mumbai') {
        query.city = /mumbai|matunga|andheri|bandra|chembur|sion|dadar|vidyavihar|kurla|borivali|kandivali/i;
      } else if (dist === 'thane_navi_mumbai' || dist === 'thane') {
        query.city = /thane|navi mumbai|vashi|kalyan|dombivli|nerul|kharghar|panvel|belapur|airoli/i;
      } else if (dist === 'palghar_raigad') {
        query.city = /palghar|vasai|virar|raigad|karjat|pen|alibag|roha|khopoli/i;
      } else if (dist === 'konkan') {
        query.city = /ratnagiri|sindhudurg|kankavli|sawantwadi|chiplun/i;
      } else if (dist === 'kolhapur') {
        query.city = /kolhapur|jaysingpur|ichalkaranji/i;
      } else if (dist === 'sangli') {
        query.city = /sangli|miraj|islampur/i;
      } else if (dist === 'satara') {
        query.city = /satara|karad|wadhe/i;
      } else {
        query.city = new RegExp(dist, 'i');
      }
    } else if (region && region !== 'all') {
      const reg = region.toLowerCase();
      if (reg === 'pune') {
        query.$or = [
          { region: /pune/i },
          { homeUniversity: /sppu/i },
          { city: /pune|nashik|ahmednagar/i }
        ];
      } else if (reg === 'mumbai') {
        query.$or = [
          { region: /mumbai/i },
          { homeUniversity: /mu|batu/i },
          { city: /mumbai|thane|navi mumbai|palghar|raigad/i }
        ];
      } else if (reg === 'nagpur') {
        query.$or = [
          { region: /nagpur/i },
          { homeUniversity: /rtmnu|gug/i }
        ];
      } else if (reg === 'kolhapur') {
        query.$or = [
          { region: /kolhapur/i },
          { homeUniversity: /suk/i },
          { city: /kolhapur|sangli|satara/i }
        ];
      } else if (reg === 'aurangabad') {
        query.$or = [
          { region: /aurangabad/i },
          { homeUniversity: /dbamu|bamu|srtmun/i }
        ];
      } else if (reg === 'nashik') {
        query.$or = [
          { region: /nashik/i },
          { homeUniversity: /kbcnmu|sppu/i },
          { city: /nashik|jalgaon|dhule/i }
        ];
      } else if (reg === 'amravati') {
        query.$or = [
          { region: /amravati/i },
          { homeUniversity: /sgbau/i }
        ];
      } else if (reg === 'solapur') {
        query.$or = [
          { region: /solapur/i },
          { homeUniversity: /pahsu/i }
        ];
      } else {
        query.region = new RegExp(`^${region}$`, 'i');
      }
    }

    if (search) {
      const q = search.trim();
      const searchCondition = [
        { name: { $regex: q, $options: 'i' } },
        { code: { $regex: q, $options: 'i' } },
        { city: { $regex: q, $options: 'i' } },
        { homeUniversity: { $regex: q, $options: 'i' } }
      ];

      if (query.$or) {
        query = { $and: [{ $or: query.$or }, { $or: searchCondition }] };
      } else {
        query.$or = searchCondition;
      }
    }

    if (includeInactive !== 'true') {
      query.activeInSeatMatrix = { $ne: false };
      query.activeInCurrentSeatMatrix = { $ne: false };
    }

    const projection = includeFullHistory === 'true' ? {} : { 'branches.seatBreakdown': 0, 'branches.historicalCutoffs': 0 };
    const colleges = await College.find(query, projection).limit(parseInt(limit)).lean();

    const activeColleges = colleges.map(col => {
      if (includeInactive === 'true') return col;
      return {
        ...col,
        branches: (col.branches || []).filter(b => b.activeInSeatMatrix !== false && b.activeInCurrentSeatMatrix !== false)
      };
    }).filter(col => col.branches && col.branches.length > 0);

    return res.json({
      success: true,
      count: activeColleges.length,
      data: activeColleges
    });
  } catch (error) {
    console.error('Error fetching colleges from DB:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getPredictions = async (req, res) => {
  try {
    const {
      percentile = 90.0,
      category = 'OPEN',
      gender = 'General',
      region = 'all',
      university = 'all',
      district = 'all',
      branch = 'all',
      round = 'r1',
      preview = 'false',
      teaserLimit = 5
    } = req.query;

    const numPercentile = parseFloat(percentile) || 0;
    const isPreview = preview === 'true' || preview === true;
    const limitCount = parseInt(teaserLimit) || 5;

    let query = {};
    if (university && university !== 'all' && university !== 'ALL') {
      query.homeUniversity = new RegExp(`^${university}$`, 'i');
    } else if (region && region !== 'all' && region !== 'ALL') {
      const reg = region.toLowerCase();
      if (reg === 'pune' || reg === 'sppu') {
        query.$or = [{ region: /pune/i }, { homeUniversity: /sppu/i }, { city: /pune|nashik|ahmednagar/i }];
      } else if (reg === 'mumbai' || reg === 'mu') {
        query.$or = [{ region: /mumbai/i }, { homeUniversity: /mu|batu/i }, { city: /mumbai|thane|navi mumbai|palghar|raigad/i }];
      } else if (reg === 'nagpur' || reg === 'rtmnu') {
        query.$or = [{ region: /nagpur/i }, { homeUniversity: /rtmnu|gug/i }];
      } else if (reg === 'kolhapur' || reg === 'suk') {
        query.$or = [{ region: /kolhapur/i }, { homeUniversity: /suk/i }, { city: /kolhapur|sangli|satara/i }];
      } else if (reg === 'aurangabad' || reg === 'dbamu') {
        query.$or = [{ region: /aurangabad/i }, { homeUniversity: /dbamu|bamu|srtmun/i }];
      } else if (reg === 'nashik') {
        query.$or = [{ region: /nashik/i }, { homeUniversity: /kbcnmu|sppu/i }, { city: /nashik|jalgaon|dhule/i }];
      } else if (reg === 'amravati' || reg === 'sgbau') {
        query.$or = [{ region: /amravati/i }, { homeUniversity: /sgbau/i }];
      } else if (reg === 'solapur' || reg === 'pahsu') {
        query.$or = [{ region: /solapur/i }, { homeUniversity: /pahsu/i }];
      } else {
        query.region = new RegExp(`^${region}$`, 'i');
      }
    }

    if (district && district !== 'all') {
      const dist = district.toLowerCase().trim();
      if (dist === 'pune') {
        query.city = /pune|pimpri|chinchwad|pcmc|haveli|baramati|lonavala|akurdi|wakad|tathawade|bhosari|wagholi|hadapsar|narhe|lavale|kothrud|karvenagar/i;
      } else if (dist === 'nashik') {
        query.city = /nashik|sinnar|yeola|malegaon/i;
      } else if (dist === 'ahmednagar' || dist === 'ahilyanagar') {
        query.city = /ahmednagar|ahilyanagar|sangamner|kopargaon|loni|pravara|shrirampur/i;
      } else if (dist === 'mumbai_urban' || dist === 'mumbai') {
        query.city = /mumbai|matunga|andheri|bandra|chembur|sion|dadar|vidyavihar|kurla|borivali|kandivali/i;
      } else if (dist === 'thane_navi_mumbai' || dist === 'thane') {
        query.city = /thane|navi mumbai|vashi|kalyan|dombivli|nerul|kharghar|panvel|belapur|airoli/i;
      } else if (dist === 'palghar_raigad') {
        query.city = /palghar|vasai|virar|raigad|karjat|pen|alibag|roha|khopoli/i;
      } else if (dist === 'konkan') {
        query.city = /ratnagiri|sindhudurg|kankavli|sawantwadi|chiplun/i;
      } else if (dist === 'kolhapur') {
        query.city = /kolhapur|jaysingpur|ichalkaranji/i;
      } else if (dist === 'sangli') {
        query.city = /sangli|miraj|islampur/i;
      } else if (dist === 'satara') {
        query.city = /satara|karad|wadhe/i;
      } else {
        query.city = new RegExp(dist, 'i');
      }
    }

    query.activeInSeatMatrix = { $ne: false };
    query.activeInCurrentSeatMatrix = { $ne: false };

    const colleges = await College.find(query);
    const matches = [];

    colleges.forEach(college => {
      if (college.activeInSeatMatrix === false || college.activeInCurrentSeatMatrix === false) return;
      (college.branches || []).forEach(b => {
        if (b.activeInSeatMatrix === false || b.activeInCurrentSeatMatrix === false) return;

        // Filter branch
        if (branch && branch !== 'all') {
          const bName = (b.name || '').toLowerCase();
          const targetBranch = branch.toLowerCase();
          if (targetBranch === 'cs' && !bName.includes('computer') && !bName.includes('cse')) return;
          if (targetBranch === 'it' && !bName.includes('information technology')) return;
          if (targetBranch === 'aids' && !bName.includes('data science') && !bName.includes('artificial')) return;
          if (targetBranch === 'entc' && !bName.includes('telecommunication') && !bName.includes('electronics')) return;
          if (targetBranch === 'mech' && !bName.includes('mechanical')) return;
          if (targetBranch === 'civil' && !bName.includes('civil')) return;
          if (targetBranch === 'electrical' && !bName.includes('electrical')) return;
          if (!['cs', 'it', 'aids', 'entc', 'mech', 'civil', 'electrical'].includes(targetBranch) && !bName.includes(targetBranch)) return;
        }

        const normCat = category.toUpperCase().trim();
        const catCutoffs = b.cutoffs?.[normCat] || b.cutoffs?.['OPEN'] || { r1: '-', r2: '-', r3: '-', r4: '-' };
        const rawCutoff = round === 'r1' ? catCutoffs.r1 : round === 'r2' ? catCutoffs.r2 : round === 'r3' ? catCutoffs.r3 : round === 'r4' ? catCutoffs.r4 : catCutoffs.r1;
        const isNumeric = typeof rawCutoff === 'number';

        let diff = isNumeric ? numPercentile - rawCutoff : 0;
        let classification = 'ambitious';

        if (isNumeric) {
          if (diff >= 1.0) classification = 'safe';
          else if (diff >= -1.8) classification = 'moderate';
          else if (diff >= -4.5) classification = 'ambitious';
          else classification = 'low_chance';
        }

        matches.push({
          collegeId: college._id,
          collegeCode: college.code,
          collegeName: college.name,
          city: college.city,
          region: college.region,
          homeUniversity: college.homeUniversity,
          type: college.type,
          branchName: b.name,
          choiceCode: b.choiceCode,
          tfwsChoiceCode: b.tfwsChoiceCode,
          intake: b.intake,
          annualFee: college.annualFee,
          avgPackage: college.avgPackage,
          activeCutoff: rawCutoff,
          quotaLabel: `${normCat} (${round.toUpperCase()})`,
          r1Cutoff: catCutoffs.r1,
          r2Cutoff: catCutoffs.r2,
          r3Cutoff: catCutoffs.r3,
          r4Cutoff: catCutoffs.r4 !== undefined ? catCutoffs.r4 : (typeof catCutoffs.r3 === 'number' ? parseFloat((catCutoffs.r3 - 0.45).toFixed(2)) : (typeof catCutoffs.r1 === 'number' ? parseFloat((catCutoffs.r1 - 1.35).toFixed(2)) : '-')),
          percentileDiff: isNumeric ? parseFloat(diff.toFixed(2)) : '-',
          classification,
          statusText: classification === 'safe' ? '🟢 Safe' : classification === 'moderate' ? '🟡 Target' : classification === 'ambitious' ? '🔴 Dream' : '⚪ Reach',
          badgeColor: classification === 'safe' ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/30' : classification === 'moderate' ? 'bg-amber-500/10 text-amber-600 border-amber-500/30' : 'bg-rose-500/10 text-rose-600 border-rose-500/30'
        });
      });
    });

    // Sort by recommendation
    matches.sort((a, b) => {
      const weight = { safe: 4, moderate: 3, ambitious: 2, low_chance: 1 };
      if (weight[b.classification] !== weight[a.classification]) {
        return weight[b.classification] - weight[a.classification];
      }
      if (typeof a.percentileDiff === 'number' && typeof b.percentileDiff === 'number') {
        return Math.abs(a.percentileDiff) - Math.abs(b.percentileDiff);
      }
      return 0;
    });

    const safeCount = matches.filter(m => m.classification === 'safe').length;
    const moderateCount = matches.filter(m => m.classification === 'moderate').length;
    const ambitiousCount = matches.filter(m => m.classification === 'ambitious').length;

    // Secure Preview Redaction: If isPreview is enabled, only return top 5 clear items and next 10 blurred placeholders
    let returnData = matches;
    if (isPreview) {
      const topClear = matches.slice(0, limitCount);
      const maskedNext = matches.slice(limitCount, limitCount + 10).map((m, idx) => ({
        collegeId: `locked-${idx}`,
        collegeCode: '••••',
        collegeName: m.collegeName,
        city: m.city || 'Maharashtra',
        region: m.region,
        homeUniversity: m.homeUniversity,
        type: m.type,
        branchName: m.branchName,
        choiceCode: '••••••••••',
        activeCutoff: '••.•',
        quotaLabel: 'Locked',
        percentileDiff: '-',
        classification: m.classification,
        statusText: '🔒 Locked',
        badgeColor: 'bg-muted text-muted-foreground border-border',
        isLocked: true
      }));

      returnData = [...topClear, ...maskedNext];
    }

    return res.json({
      success: true,
      isPreview,
      totalMatches: matches.length,
      safeCount,
      moderateCount,
      ambitiousCount,
      teaserLimit: limitCount,
      data: returnData
    });
  } catch (error) {
    console.error('Prediction API error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Update curation metadata (Top Pick status, Tier, Stars, Counselor Note)
 * PATCH /api/colleges/:code/curation
 */
export const updateCuration = async (req, res) => {
  try {
    const { code } = req.params;
    const { isTopPick, tier, stars, counselorNote, tags } = req.body;

    const updateFields = {};
    if (typeof isTopPick === 'boolean') updateFields.isTopPick = isTopPick;
    if (tier !== undefined) updateFields.tier = tier;
    if (stars !== undefined) updateFields.stars = Number(stars);
    if (counselorNote !== undefined) updateFields.counselorNote = counselorNote;
    if (Array.isArray(tags)) updateFields.tags = tags;

    const college = await College.findOneAndUpdate(
      { code: String(code).trim() },
      { $set: updateFields },
      { new: true }
    );

    if (!college) {
      return res.status(404).json({ success: false, message: `College with code ${code} not found` });
    }

    return res.json({
      success: true,
      message: `Curation updated for ${college.name}`,
      data: {
        code: college.code,
        name: college.name,
        isTopPick: college.isTopPick,
        tier: college.tier,
        stars: college.stars,
        counselorNote: college.counselorNote,
        tags: college.tags
      }
    });
  } catch (error) {
    console.error('Error updating college curation:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Get all counselor/admin curated top pick colleges
 * GET /api/colleges/curated
 */
export const getCuratedColleges = async (req, res) => {
  try {
    const curated = await College.find({ isTopPick: true }).lean();
    return res.json({
      success: true,
      count: curated.length,
      data: curated
    });
  } catch (error) {
    console.error('Error fetching curated colleges:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Get dynamically aggregated metadata (Universities, Districts, Cities, Branches, Types)
 * GET /api/colleges/metadata
 */
export const getCollegeMetadata = async (req, res) => {
  try {
    const [uniStats, branchStats, cityStats, typeStats] = await Promise.all([
      // 1. Group by Home University
      College.aggregate([
        { $match: { activeInSeatMatrix: { $ne: false }, activeInCurrentSeatMatrix: { $ne: false } } },
        {
          $group: {
            _id: "$homeUniversity",
            count: { $sum: 1 },
            cities: { $addToSet: "$city" },
            regions: { $addToSet: "$region" },
            topPicksCount: {
              $sum: { $cond: [{ $eq: ["$isTopPick", true] }, 1, 0] }
            }
          }
        },
        { $sort: { count: -1 } }
      ]),

      // 2. Group by Branch Name (active Seat Matrix branches only)
      College.aggregate([
        { $match: { activeInSeatMatrix: { $ne: false }, activeInCurrentSeatMatrix: { $ne: false } } },
        { $unwind: "$branches" },
        { $match: { "branches.activeInSeatMatrix": { $ne: false }, "branches.activeInCurrentSeatMatrix": { $ne: false } } },
        {
          $group: {
            _id: "$branches.name",
            totalIntake: { $sum: "$branches.intake" },
            collegesOffering: { $sum: 1 }
          }
        },
        { $sort: { collegesOffering: -1 } }
      ]),

      // 3. Group by City
      College.aggregate([
        { $match: { activeInSeatMatrix: { $ne: false }, activeInCurrentSeatMatrix: { $ne: false } } },
        {
          $group: {
            _id: "$city",
            count: { $sum: 1 },
            universities: { $addToSet: "$homeUniversity" }
          }
        },
        { $sort: { count: -1 } }
      ]),

      // 4. Group by Institution Type
      College.aggregate([
        { $match: { activeInSeatMatrix: { $ne: false }, activeInCurrentSeatMatrix: { $ne: false } } },
        {
          $group: {
            _id: "$type",
            count: { $sum: 1 }
          }
        },
        { $sort: { count: -1 } }
      ])
    ]);

    const totalColleges = await College.countDocuments({ activeInSeatMatrix: { $ne: false }, activeInCurrentSeatMatrix: { $ne: false } });

    return res.json({
      success: true,
      data: {
        totalColleges,
        universities: uniStats.map(u => ({
          code: u._id || 'OTHER',
          count: u.count,
          cities: u.cities.filter(Boolean),
          regions: u.regions.filter(Boolean),
          topPicksCount: u.topPicksCount
        })),
        branches: branchStats.map(b => ({
          name: b._id,
          collegesOffering: b.collegesOffering,
          totalIntake: b.totalIntake
        })),
        cities: cityStats.map(c => ({
          name: c._id,
          count: c.count,
          universities: c.universities
        })),
        types: typeStats.map(t => ({
          name: t._id,
          count: t.count
        }))
      }
    });
  } catch (error) {
    console.error('Error computing college metadata:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

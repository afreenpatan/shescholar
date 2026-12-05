import type {
  DeadlineStatus,
  EligibilityCheck,
  EligibilityClassification,
  EligibilityEvaluation,
  Opportunity,
  StudentProfile,
} from '../src/types/sheScholar.js';

export function calculateDeadlineInfo(deadlineStr: string): {
  daysRemaining: number | null;
  status: DeadlineStatus;
  label: string;
} {
  if (!deadlineStr) {
    return { daysRemaining: null, status: 'open', label: 'Check official portal' };
  }
  const today = new Date();
  const todayUtc = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());
  const parsed = new Date(`${deadlineStr}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) {
    return { daysRemaining: null, status: 'open', label: 'Check official portal' };
  }
  const diffDays = Math.ceil((parsed.getTime() - todayUtc) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) {
    return { daysRemaining: diffDays, status: 'closed', label: 'Closed' };
  }
  if (diffDays === 0) {
    return { daysRemaining: 0, status: 'approaching', label: 'Closes today' };
  }
  if (diffDays <= 3) {
    return {
      daysRemaining: diffDays,
      status: 'approaching',
      label: `${diffDays} day${diffDays === 1 ? '' : 's'} left`,
    };
  }
  if (diffDays <= 7) {
    return { daysRemaining: diffDays, status: 'closing_soon', label: `${diffDays} days left` };
  }
  return { daysRemaining: diffDays, status: 'open', label: `${diffDays} days left` };
}

export function parseIncomeLimit(incomeRange: string): number | null {
  if (!incomeRange) return null;
  const cleaned = incomeRange.toLowerCase();
  if (cleaned.includes('below 1') || cleaned.includes('< 1')) return 100000;
  if (cleaned.includes('1 - 2.5') || cleaned.includes('1-2.5') || cleaned.includes('below 2.5')) return 250000;
  if (cleaned.includes('2.5 - 5') || cleaned.includes('2.5-5')) return 500000;
  if (cleaned.includes('5 - 8') || cleaned.includes('5-8') || cleaned.includes('below 8')) return 800000;
  if (cleaned.includes('above 8') || cleaned.includes('> 8')) return 1200000;
  return null;
}

export function calculateProfileCompletion(profile: Partial<StudentProfile>): {
  percentage: number;
  tip: string;
} {
  const fields: Array<{ key: keyof StudentProfile; weight: number; tip: string }> = [
    { key: 'name', weight: 10, tip: 'Add your name to personalize your dashboard.' },
    { key: 'gender', weight: 10, tip: 'Add your gender to surface women-focused opportunities.' },
    { key: 'state', weight: 10, tip: 'Add your state to discover regional schemes.' },
    { key: 'educationLevel', weight: 15, tip: 'Select your education level for accurate filtering.' },
    { key: 'degree', weight: 10, tip: 'Add your degree (e.g., B.Tech) to refine matches.' },
    { key: 'branch', weight: 10, tip: 'Add your branch or specialization to improve matching.' },
    { key: 'year', weight: 10, tip: 'Add your current academic year.' },
    { key: 'cgpa', weight: 10, tip: 'Add your CGPA or percentage for merit-based matches.' },
    { key: 'interests', weight: 10, tip: 'Add your interests to improve recommendations.' },
    { key: 'preferences', weight: 5, tip: 'Select preferred opportunity types.' },
  ];

  let score = 0;
  let firstMissingTip = 'Your profile is complete! Keep academic scores updated each semester.';

  for (const f of fields) {
    const val = profile[f.key];
    const filled = Array.isArray(val)
      ? val.length > 0
      : typeof val === 'number'
      ? !Number.isNaN(val)
      : Boolean(val && String(val).trim().length > 0);
    if (filled) {
      score += f.weight;
    } else if (firstMissingTip.startsWith('Your profile is complete')) {
      firstMissingTip = f.tip;
    }
  }

  return { percentage: Math.min(100, score), tip: firstMissingTip };
}

function normalize(val: string): string {
  return val.trim().toLowerCase();
}

function listMatches(allowed: string[], candidate: string, wildcardTokens: string[]): boolean {
  if (!allowed || allowed.length === 0) return true;
  const normAllowed = allowed.map(normalize);
  if (normAllowed.some((a) => wildcardTokens.some((w) => a.includes(w)))) return true;
  const normCand = normalize(candidate);
  return normAllowed.some((a) => a === normCand || a.includes(normCand) || normCand.includes(a));
}

export function evaluateEligibility(
  profile: Partial<StudentProfile> | null | undefined,
  opportunity: Opportunity
): EligibilityEvaluation {
  const checks: EligibilityCheck[] = [];
  const missingConditions: string[] = [];
  let hasUnmet = false;
  let hasMissing = false;

  const hasEnoughOppInfo =
    opportunity.educationLevels.length > 0 ||
    Boolean(opportunity.gender) ||
    opportunity.branches.length > 0;

  if (!hasEnoughOppInfo) {
    return {
      classification: 'UNKNOWN',
      summary:
        'Detailed structured criteria are limited in SheScholar. Please verify eligibility on the official source.',
      checks: [
        {
          field: 'source',
          label: 'Official Criteria',
          status: 'info',
          detail: 'Check the official organization portal for full eligibility criteria.',
        },
      ],
      missingConditions: ['Complete eligibility criteria on official source'],
    };
  }

  // 1. Gender
  if (opportunity.gender && normalize(opportunity.gender) !== 'all') {
    if (!profile?.gender) {
      hasMissing = true;
      const msg = 'Gender information required to determine this condition.';
      missingConditions.push(msg);
      checks.push({ field: 'gender', label: 'Gender Requirement', status: 'missing_profile', detail: msg });
    } else if (normalize(profile.gender) === normalize(opportunity.gender)) {
      checks.push({
        field: 'gender',
        label: 'Gender Requirement',
        status: 'met',
        detail: `Accepts ${opportunity.gender.toLowerCase()} students`,
      });
    } else {
      hasUnmet = true;
      checks.push({
        field: 'gender',
        label: 'Gender Requirement',
        status: 'unmet',
        detail: `Specified for ${opportunity.gender} applicants`,
      });
    }
  } else {
    checks.push({
      field: 'gender',
      label: 'Gender Requirement',
      status: 'met',
      detail: 'Open to all genders',
    });
  }

  // 2. Education level
  if (opportunity.educationLevels.length > 0) {
    if (!profile?.educationLevel) {
      hasMissing = true;
      const msg = 'Education level required to determine this condition.';
      missingConditions.push(msg);
      checks.push({ field: 'educationLevel', label: 'Education Level', status: 'missing_profile', detail: msg });
    } else if (listMatches(opportunity.educationLevels, profile.educationLevel, ['all'])) {
      checks.push({
        field: 'educationLevel',
        label: 'Education Level',
        status: 'met',
        detail: `Matches ${profile.educationLevel}`,
      });
    } else {
      hasUnmet = true;
      checks.push({
        field: 'educationLevel',
        label: 'Education Level',
        status: 'unmet',
        detail: `Requires ${opportunity.educationLevels.join(' / ')}`,
      });
    }
  }

  // 3. Degree & Branch
  if (opportunity.degrees.length > 0) {
    if (!profile?.degree) {
      hasMissing = true;
      const msg = 'Degree information required to verify degree alignment.';
      missingConditions.push(msg);
      checks.push({ field: 'degree', label: 'Degree', status: 'missing_profile', detail: msg });
    } else if (listMatches(opportunity.degrees, profile.degree, ['all'])) {
      checks.push({
        field: 'degree',
        label: 'Degree',
        status: 'met',
        detail: `Compatible with ${profile.degree}`,
      });
    } else {
      hasUnmet = true;
      checks.push({
        field: 'degree',
        label: 'Degree',
        status: 'unmet',
        detail: `Targeted at ${opportunity.degrees.join(', ')}`,
      });
    }
  }

  if (opportunity.branches.length > 0) {
    const isTechnical =
      profile?.degree && ['b.tech', 'b.e', 'diploma', 'm.tech'].includes(normalize(profile.degree));
    if (!profile?.branch) {
      hasMissing = true;
      const msg = 'Academic branch required to verify branch compatibility.';
      missingConditions.push(msg);
      checks.push({ field: 'branch', label: 'Branch / Field', status: 'missing_profile', detail: msg });
    } else if (
      listMatches(opportunity.branches, profile.branch, ['all branches']) ||
      (isTechnical && opportunity.branches.some((b) => normalize(b).includes('all technical')))
    ) {
      checks.push({
        field: 'branch',
        label: 'Branch / Field',
        status: 'met',
        detail: `Includes ${profile.branch}`,
      });
    } else {
      hasUnmet = true;
      checks.push({
        field: 'branch',
        label: 'Branch / Field',
        status: 'unmet',
        detail: `Specified for ${opportunity.branches.slice(0, 3).join(', ')}`,
      });
    }
  }

  // 4. Year
  if (opportunity.years.length > 0) {
    if (!profile?.year) {
      hasMissing = true;
      const msg = 'Current year of study required to determine this condition.';
      missingConditions.push(msg);
      checks.push({ field: 'year', label: 'Academic Year', status: 'missing_profile', detail: msg });
    } else if (listMatches(opportunity.years, profile.year, ['all'])) {
      checks.push({
        field: 'year',
        label: 'Academic Year',
        status: 'met',
        detail: `Accepts ${profile.year} students`,
      });
    } else {
      hasUnmet = true;
      checks.push({
        field: 'year',
        label: 'Academic Year',
        status: 'unmet',
        detail: `Open to ${opportunity.years.join(', ')}`,
      });
    }
  }

  // 5. Academic score (CGPA or percentage)
  if (opportunity.minimumCgpa !== null || opportunity.minimumPercentage !== null) {
    const userCgpa = profile?.cgpa ?? null;
    const userPct = profile?.percentage12 ?? (userCgpa !== null ? Number((userCgpa * 9.5).toFixed(1)) : null);

    if (userCgpa === null && userPct === null) {
      hasMissing = true;
      const msg = 'Academic score (CGPA / percentage) required to verify minimum merit criteria.';
      missingConditions.push(msg);
      checks.push({ field: 'academic', label: 'Academic Merit', status: 'missing_profile', detail: msg });
    } else {
      const cgpaOk =
        opportunity.minimumCgpa === null ||
        (userCgpa !== null ? userCgpa >= opportunity.minimumCgpa : (userPct ?? 0) >= opportunity.minimumCgpa * 9.5);
      const pctOk =
        opportunity.minimumPercentage === null || (userPct !== null && userPct >= opportunity.minimumPercentage);

      if (cgpaOk && pctOk) {
        checks.push({
          field: 'academic',
          label: 'Academic Merit',
          status: 'met',
          detail: 'Appears compatible with stated academic minimum',
        });
      } else {
        hasUnmet = true;
        checks.push({
          field: 'academic',
          label: 'Academic Merit',
          status: 'unmet',
          detail: `Minimum requirement: ${
            opportunity.minimumCgpa ? `${opportunity.minimumCgpa} CGPA` : `${opportunity.minimumPercentage}%`
          }`,
        });
      }
    }
  }

  // 6. Income limit
  if (opportunity.incomeLimit !== null) {
    const estimatedIncome = parseIncomeLimit(profile?.incomeRange ?? '');
    if (estimatedIncome === null) {
      hasMissing = true;
      const msg = 'Income information required to determine this condition.';
      missingConditions.push(msg);
      checks.push({
        field: 'income',
        label: 'Family Income Requirement',
        status: 'missing_profile',
        detail: msg,
      });
    } else if (estimatedIncome <= opportunity.incomeLimit) {
      checks.push({
        field: 'income',
        label: 'Family Income Requirement',
        status: 'met',
        detail: `Profile income range aligns with limit (<= ₹${(opportunity.incomeLimit / 100000).toFixed(1)}L/yr)`,
      });
    } else {
      hasUnmet = true;
      checks.push({
        field: 'income',
        label: 'Family Income Requirement',
        status: 'unmet',
        detail: `Official scheme specifies annual income limit of ₹${opportunity.incomeLimit.toLocaleString('en-IN')}`,
      });
    }
  }

  // 7. State / Location
  if (opportunity.states.length > 0 && !opportunity.states.some((s) => normalize(s) === 'all india')) {
    if (!profile?.state) {
      hasMissing = true;
      const msg = 'State of domicile required to verify regional eligibility.';
      missingConditions.push(msg);
      checks.push({ field: 'state', label: 'Location / Domicile', status: 'missing_profile', detail: msg });
    } else if (listMatches(opportunity.states, profile.state, ['all india'])) {
      checks.push({
        field: 'state',
        label: 'Location / Domicile',
        status: 'met',
        detail: `Available in ${profile.state}`,
      });
    } else {
      hasUnmet = true;
      checks.push({
        field: 'state',
        label: 'Location / Domicile',
        status: 'unmet',
        detail: `Restricted to ${opportunity.states.join(', ')}`,
      });
    }
  }

  let classification: EligibilityClassification = 'MATCH';
  let summary =
    'Your profile matches the eligibility information currently stored in SheScholar. Final eligibility must be confirmed on the official source.';

  if (hasUnmet) {
    classification = 'DOES_NOT_MATCH';
    summary =
      'One or more stated requirements differ from your current profile. Review conditions carefully on the official source.';
  } else if (hasMissing) {
    classification = 'PARTIAL_MATCH';
    summary =
      'Available profile fields align, though some optional conditions need more information or official verification.';
  }

  return {
    classification,
    summary,
    checks,
    missingConditions,
  };
}

import type {
  ApplicationStatus,
  MatchLabel,
  Opportunity,
  RecommendationScore,
  StudentProfile,
} from '../src/types/sheScholar.js';
import { calculateDeadlineInfo, evaluateEligibility } from './eligibility.js';

export interface ScoringWeights {
  education: number;
  branch: number;
  year: number;
  eligibilityAttributes: number;
  location: number;
  academic: number;
  interestSemantic: number;
}

export const DEFAULT_WEIGHTS: ScoringWeights = {
  education: 0.2,
  branch: 0.2,
  year: 0.15,
  eligibilityAttributes: 0.15,
  location: 0.1,
  academic: 0.1,
  interestSemantic: 0.1,
};

// Domain concept expansion map so NLP semantic matching bridges non-exact vocabulary
const CONCEPT_EXPANSIONS: Record<string, string[]> = {
  ai: ['artificial intelligence', 'computational sciences', 'machine learning', 'neural', 'intelligent systems', 'deep learning'],
  'artificial intelligence': ['ai', 'computational sciences', 'machine learning', 'data-driven technologies', 'python'],
  ml: ['machine learning', 'artificial intelligence', 'data science', 'predictive modeling', 'python'],
  'machine learning': ['ml', 'artificial intelligence', 'computational sciences', 'data-driven technologies', 'python'],
  python: ['programming', 'software', 'machine learning', 'data science', 'artificial intelligence', 'computational'],
  'data science': ['analytics', 'data-driven technologies', 'statistics', 'python', 'machine learning', 'computational sciences'],
  research: ['fellowship', 'scientific inquiry', 'laboratory', 'mentored research', 'publications', 'computational sciences'],
  cybersecurity: ['security', 'network resilience', 'devsecops', 'ethical hacking', 'threat modeling'],
  cloud: ['cloud computing', 'distributed systems', 'containers', 'infrastructure'],
  electronics: ['ece', 'embedded', 'iot', 'hardware', 'semiconductor', 'tinyml'],
  entrepreneurship: ['founder', 'startup', 'venture', 'incubation', 'business'],
  design: ['ux', 'ui', 'accessibility', 'human-computer interaction', 'product design'],
  healthcare: ['medical', 'biotech', 'health', 'clinical'],
  women: ['female', 'girl', 'women in tech', 'stem equity'],
};

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'into', 'across', 'including', 'students', 'student',
  'program', 'programs', 'opportunity', 'opportunities', 'demo', 'record', 'are', 'who', 'can', 'their', 'your',
]);

export function tokenizeWithExpansion(text: string): string[] {
  const clean = text.toLowerCase().replace(/[^a-z0-9\s]+/g, ' ');
  const baseTokens = clean.split(/\s+/).filter((t) => t.length > 1 && !STOP_WORDS.has(t));
  const expanded = [...baseTokens];

  for (const [phrase, synonyms] of Object.entries(CONCEPT_EXPANSIONS)) {
    if (clean.includes(phrase)) {
      for (const syn of synonyms) {
        expanded.push(...syn.split(/\s+/));
      }
    }
  }
  return expanded;
}

export function buildTermFrequencyVector(text: string): Record<string, number> {
  const tokens = tokenizeWithExpansion(text);
  const counts: Record<string, number> = {};
  for (const t of tokens) {
    counts[t] = (counts[t] ?? 0) + 1;
  }
  const len = Math.max(1, tokens.length);
  for (const k of Object.keys(counts)) {
    counts[k] = counts[k] / len;
  }
  return counts;
}

export function cosineSimilarity(vecA: Record<string, number>, vecB: Record<string, number>): number {
  let dot = 0;
  let magA = 0;
  let magB = 0;
  for (const [k, v] of Object.entries(vecA)) {
    magA += v * v;
    if (vecB[k] !== undefined) {
      dot += v * vecB[k];
    }
  }
  for (const v of Object.values(vecB)) {
    magB += v * v;
  }
  if (magA === 0 || magB === 0) return 0;
  return dot / (Math.sqrt(magA) * Math.sqrt(magB));
}

export function buildOpportunityEmbeddingText(opp: Opportunity): string {
  return [
    opp.title,
    opp.organization,
    opp.type,
    opp.description,
    opp.branches.join(' '),
    opp.interests.join(' '),
    opp.specialConditions.join(' '),
  ].join(' ');
}

export function buildProfileQueryText(profile: Partial<StudentProfile>): string {
  return [
    profile.educationLevel ?? '',
    profile.degree ?? '',
    profile.branch ?? '',
    profile.year ?? '',
    profile.gender ?? '',
    profile.state ?? '',
    profile.achievements ?? '',
    (profile.interests ?? []).join(' '),
    (profile.preferences ?? []).join(' '),
  ].join(' ');
}

export function scoreToMatchLabel(score: number, classification: string): MatchLabel {
  if (classification === 'DOES_NOT_MATCH') return 'Check eligibility';
  if (score >= 76) return 'Strong profile match';
  if (score >= 56) return 'Good profile match';
  if (score >= 38) return 'Potential match';
  return 'Check eligibility';
}

export interface FeedbackPenaltyMap {
  dislikedIds: Set<string>;
  dislikedTypes: Map<string, number>;
}

export function computeRecommendations(
  profile: Partial<StudentProfile> | null,
  opportunities: Opportunity[],
  precomputedVectors: Map<string, Record<string, number>>,
  savedIds: Set<string>,
  appStatusMap: Map<string, ApplicationStatus>,
  feedbackMap: FeedbackPenaltyMap = { dislikedIds: new Set(), dislikedTypes: new Map() },
  weights: ScoringWeights = DEFAULT_WEIGHTS
): RecommendationScore[] {
  const profileVector = profile ? buildTermFrequencyVector(buildProfileQueryText(profile)) : {};

  const scored: RecommendationScore[] = [];

  for (const opp of opportunities) {
    // Only verified opportunities appear in default recommendations
    if (opp.verificationStatus !== 'VERIFIED_OFFICIAL' && opp.verificationStatus !== 'VERIFIED_ORGANIZATION') {
      continue;
    }

    const deadlineInfo = calculateDeadlineInfo(opp.deadline);
    if (deadlineInfo.status === 'closed' || opp.status === 'expired') {
      continue;
    }

    const eligibility = evaluateEligibility(profile, opp);
    // Layer 1: Hard eligibility filter excludes clear mismatches
    if (eligibility.classification === 'DOES_NOT_MATCH') {
      continue;
    }

    const oppVec =
      precomputedVectors.get(opp.id) ?? buildTermFrequencyVector(buildOpportunityEmbeddingText(opp));
    const semanticSimilarity = profile ? cosineSimilarity(profileVector, oppVec) : 0.25;

    // Layer 2: Weighted feature breakdown
    const checkMap = new Map(eligibility.checks.map((c) => [c.field, c]));

    const eduScore =
      checkMap.get('educationLevel')?.status === 'met' || checkMap.get('degree')?.status === 'met'
        ? 1
        : checkMap.get('educationLevel')?.status === 'missing_profile'
        ? 0.4
        : 0.2;

    const branchScore =
      checkMap.get('branch')?.status === 'met'
        ? 1
        : checkMap.get('branch')?.status === 'missing_profile'
        ? 0.4
        : 0.2;

    const yearScore =
      checkMap.get('year')?.status === 'met'
        ? 1
        : checkMap.get('year')?.status === 'missing_profile'
        ? 0.45
        : 0.2;

    const genderMet = checkMap.get('gender')?.status === 'met' ? 1 : 0.45;
    const isWomenTargeted = opp.gender.toLowerCase() === 'female' && profile?.gender?.toLowerCase() === 'female';
    const attrScore = isWomenTargeted ? 1 : genderMet * 0.85;

    const locScore =
      checkMap.get('state')?.status === 'met' || opp.states.some((s) => s.toLowerCase() === 'all india')
        ? 1
        : 0.4;

    const acadScore =
      checkMap.get('academic')?.status === 'met'
        ? 1
        : checkMap.get('academic')?.status === 'missing_profile'
        ? 0.5
        : 0.7;

    // Combine interest overlap + NLP semantic similarity + preference boost
    const userInterests = new Set((profile?.interests ?? []).map((i) => i.toLowerCase()));
    const oppInterests = opp.interests.map((i) => i.toLowerCase());
    const directInterestHits = oppInterests.filter((i) => userInterests.has(i)).length;
    const prefBoost = (profile?.preferences ?? []).some(
      (p) => p.toLowerCase().includes(opp.type.toLowerCase()) || opp.type.toLowerCase().includes(p.toLowerCase())
    )
      ? 0.2
      : 0;

    const interestScore = Math.min(
      1,
      semanticSimilarity * 1.45 + (directInterestHits > 0 ? Math.min(0.55, directInterestHits * 0.22) : 0) + prefBoost
    );

    let total =
      (eduScore * weights.education +
        branchScore * weights.branch +
        yearScore * weights.year +
        attrScore * weights.eligibilityAttributes +
        locScore * weights.location +
        acadScore * weights.academic +
        interestScore * weights.interestSemantic) *
      100;

    // Feedback personalization adjustment
    if (feedbackMap.dislikedIds.has(opp.id)) {
      total -= 35;
    }
    const typePenalty = feedbackMap.dislikedTypes.get(opp.type) ?? 0;
    if (typePenalty > 0) {
      total -= Math.min(18, typePenalty * 6);
    }

    const profileRelevanceScore = Math.max(10, Math.min(98, Math.round(total)));
    const matchLabel = scoreToMatchLabel(profileRelevanceScore, eligibility.classification);

    // Explainable reasons
    const reasons: string[] = [];
    if (isWomenTargeted) reasons.push('Accepts female students');
    if (checkMap.get('educationLevel')?.status === 'met') reasons.push('Your education level matches');
    if (checkMap.get('degree')?.status === 'met') reasons.push(`Compatible with ${profile?.degree}`);
    if (checkMap.get('branch')?.status === 'met') reasons.push('Your branch aligns with listed fields');
    if (checkMap.get('year')?.status === 'met') reasons.push(`${profile?.year} students can apply`);
    if (directInterestHits > 0) {
      const matchedNames = opp.interests.filter((i) => userInterests.has(i.toLowerCase())).slice(0, 2);
      reasons.push(`Matches your ${matchedNames.join(' & ')} interests`);
    } else if (semanticSimilarity > 0.14) {
      reasons.push('Related to your technology & academic profile');
    }
    if (opp.states.some((s) => s.toLowerCase() === (profile?.state ?? '').toLowerCase())) {
      reasons.push(`Specific to ${profile?.state}`);
    }
    if (reasons.length === 0) {
      reasons.push('Verified opportunity open to your student track');
    }

    const cautions: string[] = [...eligibility.missingConditions];
    if (opp.specialConditions.length > 0) {
      cautions.push('Additional official criteria may apply — confirm on the official portal.');
    }

    scored.push({
      opportunity: opp,
      eligibility,
      profileRelevanceScore,
      matchLabel,
      semanticSimilarity: Number(semanticSimilarity.toFixed(3)),
      reasons: reasons.slice(0, 4),
      cautions: cautions.slice(0, 3),
      deadlineInfo,
      isSaved: savedIds.has(opp.id),
      applicationStatus: appStatusMap.get(opp.id),
    });
  }

  scored.sort((a, b) => b.profileRelevanceScore - a.profileRelevanceScore);
  return scored;
}

export interface ParsedVoiceIntent {
  query: string;
  type?: string;
  branch?: string;
  year?: string;
  state?: string;
  gender?: string;
  educationLevel?: string;
  extractedSummary: string[];
}

export function extractVoiceIntent(transcript: string): ParsedVoiceIntent {
  const lower = transcript.toLowerCase();
  const extractedSummary: string[] = [];
  const result: ParsedVoiceIntent = {
    query: '',
    extractedSummary,
  };

  if (lower.includes('scholarship')) {
    result.type = 'Scholarship';
    extractedSummary.push('Type: Scholarship');
  } else if (lower.includes('internship')) {
    result.type = 'Internship';
    extractedSummary.push('Type: Internship');
  } else if (lower.includes('fellowship')) {
    result.type = 'Fellowship';
    extractedSummary.push('Type: Fellowship');
  } else if (lower.includes('hackathon')) {
    result.type = 'Hackathon';
    extractedSummary.push('Type: Hackathon');
  } else if (lower.includes('competition')) {
    result.type = 'Competition';
    extractedSummary.push('Type: Competition');
  } else if (lower.includes('women in tech') || lower.includes('women-in-tech')) {
    result.type = 'Women in Tech';
    extractedSummary.push('Type: Women in Tech');
  }

  if (lower.includes('girl') || lower.includes('women') || lower.includes('female')) {
    result.gender = 'Female';
    extractedSummary.push('Eligibility: Women-focused / Female');
  }

  if (lower.includes('third year') || lower.includes('3rd year')) {
    result.year = '3rd Year';
    extractedSummary.push('Year: 3rd Year');
  } else if (lower.includes('second year') || lower.includes('2nd year')) {
    result.year = '2nd Year';
    extractedSummary.push('Year: 2nd Year');
  } else if (lower.includes('first year') || lower.includes('1st year')) {
    result.year = '1st Year';
    extractedSummary.push('Year: 1st Year');
  } else if (lower.includes('fourth year') || lower.includes('final year') || lower.includes('4th year')) {
    result.year = '4th Year';
    extractedSummary.push('Year: 4th Year');
  }

  if (lower.includes('ai') || lower.includes('artificial intelligence') || lower.includes('ml') || lower.includes('machine learning')) {
    result.branch = 'Artificial Intelligence & Machine Learning';
    result.query = 'AI Machine Learning';
    extractedSummary.push('Field: AI & ML');
  } else if (lower.includes('computer science') || lower.includes('cse')) {
    result.branch = 'Computer Science';
    result.query = 'Computer Science';
    extractedSummary.push('Field: Computer Science');
  } else if (lower.includes('data science')) {
    result.branch = 'Data Science';
    result.query = 'Data Science';
    extractedSummary.push('Field: Data Science');
  } else if (lower.includes('electronics') || lower.includes('ece')) {
    result.branch = 'Electronics & Communication';
    result.query = 'Electronics';
    extractedSummary.push('Field: ECE');
  }

  const states = ['andhra pradesh', 'telangana', 'karnataka', 'tamil nadu', 'maharashtra', 'kerala', 'delhi'];
  for (const st of states) {
    if (lower.includes(st)) {
      result.state = st.replace(/\b\w/g, (c) => c.toUpperCase());
      extractedSummary.push(`State: ${result.state}`);
      break;
    }
  }

  if (lower.includes('b.tech') || lower.includes('btech') || lower.includes('undergraduate')) {
    result.educationLevel = 'Undergraduate';
    extractedSummary.push('Level: Undergraduate');
  } else if (lower.includes('postgraduate') || lower.includes('m.tech') || lower.includes('masters')) {
    result.educationLevel = 'Postgraduate';
    extractedSummary.push('Level: Postgraduate');
  }

  if (!result.query) {
    result.query = transcript
      .replace(/\b(i am|a|an|student|from|show me|find|looking for|please|for)\b/gi, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  return result;
}

export function answerAssistantQuery(
  question: string,
  profile: Partial<StudentProfile> | null,
  opportunities: Opportunity[],
  precomputedVectors: Map<string, Record<string, number>>
): {
  answer: string;
  matchedOpportunities: { id: string; title: string; organization: string; deadline: string; type: string }[];
} {
  const verified = opportunities.filter(
    (o) =>
      (o.verificationStatus === 'VERIFIED_OFFICIAL' || o.verificationStatus === 'VERIFIED_ORGANIZATION') &&
      o.status !== 'expired'
  );
  const q = question.toLowerCase().trim();

  if (!q) {
    return {
      answer: 'Ask me about verified scholarships, closing deadlines, required documents, or AI/women-in-tech opportunities.',
      matchedOpportunities: [],
    };
  }

  // Document query for a specific opportunity mentioned in the prompt
  if (q.includes('document')) {
    const mentioned = verified.find(
      (o) =>
        q.includes(o.title.toLowerCase().split('(')[0].trim().slice(0, 18)) ||
        o.title
          .toLowerCase()
          .split(/\s+/)
          .filter((w) => w.length > 4)
          .some((w) => q.includes(w))
    );
    if (mentioned) {
      const docs = mentioned.documents.map((d) => `${d.documentName}${d.required ? ' (Required)' : ' (Optional)'}`);
      return {
        answer: `For **${mentioned.title}**, the official record lists these documents:\n• ${docs.join('\n• ')}\n\nPlease confirm final document requirements on ${mentioned.officialInfoUrl}.`,
        matchedOpportunities: [
          {
            id: mentioned.id,
            title: mentioned.title,
            organization: mentioned.organization,
            deadline: mentioned.deadline,
            type: mentioned.type,
          },
        ],
      };
    }
    return {
      answer:
        "I couldn't verify which specific opportunity you meant. Open any opportunity card to see its verified Required Documents checklist, or mention the scheme name (e.g., Pragati Scholarship).",
      matchedOpportunities: [],
    };
  }

  // Filter by deadline urgency
  if (q.includes('this week') || q.includes('week ends') || q.includes('closing soon')) {
    const closingWeek = verified
      .filter((o) => {
        const d = calculateDeadlineInfo(o.deadline);
        return d.daysRemaining !== null && d.daysRemaining >= 0 && d.daysRemaining <= 7;
      })
      .slice(0, 5);
    if (closingWeek.length === 0) {
      return {
        answer: "There are no verified opportunities closing within the next 7 days in our current database.",
        matchedOpportunities: [],
      };
    }
    return {
      answer: `Here are ${closingWeek.length} verified opportunities closing within 7 days:`,
      matchedOpportunities: closingWeek.map((o) => ({
        id: o.id,
        title: o.title,
        organization: o.organization,
        deadline: o.deadline,
        type: o.type,
      })),
    };
  }

  if (q.includes('this month') || q.includes('closing')) {
    const closingMonth = verified
      .filter((o) => {
        const d = calculateDeadlineInfo(o.deadline);
        return d.daysRemaining !== null && d.daysRemaining >= 0 && d.daysRemaining <= 30;
      })
      .slice(0, 6);
    if (closingMonth.length === 0) {
      return {
        answer: "I couldn't verify any opportunities closing this month right now. Please check back or explore all open listings.",
        matchedOpportunities: [],
      };
    }
    return {
      answer: `Found ${closingMonth.length} verified opportunities closing within 30 days:`,
      matchedOpportunities: closingMonth.map((o) => ({
        id: o.id,
        title: o.title,
        organization: o.organization,
        deadline: o.deadline,
        type: o.type,
      })),
    };
  }

  // Why recommended query
  if (q.includes('why') && q.includes('recommend')) {
    const recs = computeRecommendations(profile, verified, precomputedVectors, new Set(), new Map());
    const top = recs[0];
    if (!top) {
      return {
        answer: 'Complete your student profile so SheScholar can explain why opportunities match your education and interests.',
        matchedOpportunities: [],
      };
    }
    return {
      answer: `Your top match **${top.opportunity.title}** (${top.matchLabel}) is recommended because:\n• ${top.reasons.join('\n• ')}\n\nAlways verify final eligibility on the official source.`,
      matchedOpportunities: [
        {
          id: top.opportunity.id,
          title: top.opportunity.title,
          organization: top.opportunity.organization,
          deadline: top.opportunity.deadline,
          type: top.opportunity.type,
        },
      ],
    };
  }

  // Semantic + keyword search across verified database
  const qVec = buildTermFrequencyVector(q);
  const ranked = verified
    .map((opp) => {
      const oppVec = precomputedVectors.get(opp.id) ?? buildTermFrequencyVector(buildOpportunityEmbeddingText(opp));
      let sim = cosineSimilarity(qVec, oppVec);
      if (q.includes('scholarship') && opp.type === 'Scholarship') sim += 0.25;
      if (q.includes('internship') && opp.type === 'Internship') sim += 0.25;
      if (q.includes('fellowship') && opp.type === 'Fellowship') sim += 0.25;
      if ((q.includes('women') || q.includes('girl')) && (opp.gender === 'Female' || opp.type === 'Women in Tech')) {
        sim += 0.2;
      }
      return { opp, sim };
    })
    .filter((item) => item.sim > 0.08)
    .sort((a, b) => b.sim - a.sim)
    .slice(0, 5);

  if (ranked.length === 0) {
    return {
      answer: "I couldn't verify that information. Please check the official source or try searching by field (e.g., AI, scholarships, internships, women-in-tech).",
      matchedOpportunities: [],
    };
  }

  return {
    answer: `Based strictly on SheScholar’s verified records, here are the closest matches for your question:`,
    matchedOpportunities: ranked.map(({ opp }) => ({
      id: opp.id,
      title: opp.title,
      organization: opp.organization,
      deadline: opp.deadline,
      type: opp.type,
    })),
  };
}

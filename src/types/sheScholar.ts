export type LanguageCode = 'en' | 'te' | 'hi';

export type OpportunityType =
  | 'Scholarship'
  | 'Fellowship'
  | 'Internship'
  | 'Competition'
  | 'Hackathon'
  | 'Training'
  | 'Certification'
  | 'Research'
  | 'Women in Tech'
  | 'Entrepreneurship'
  | 'Grant';

export type VerificationStatus =
  | 'VERIFIED_OFFICIAL'
  | 'VERIFIED_ORGANIZATION'
  | 'PENDING_VERIFICATION'
  | 'EXPIRED'
  | 'NEEDS_UPDATE';

export type DeadlineStatus = 'open' | 'closing_soon' | 'approaching' | 'closed';

export type EligibilityClassification =
  | 'MATCH'
  | 'PARTIAL_MATCH'
  | 'DOES_NOT_MATCH'
  | 'UNKNOWN';

export type MatchLabel =
  | 'Strong profile match'
  | 'Good profile match'
  | 'Potential match'
  | 'Check eligibility';

export type ApplicationStatus =
  | 'Saved'
  | 'Planning to apply'
  | 'Application started'
  | 'Applied'
  | 'Interview/selection stage'
  | 'Selected'
  | 'Not selected';

export interface UserAccount {
  id: string;
  email: string;
  role: 'student' | 'admin';
  createdAt: string;
}

export interface StudentProfile {
  id: string;
  userId: string;
  name: string;
  ageRange: string;
  gender: string;
  state: string;
  district: string;
  city: string;
  educationLevel: string;
  degree: string;
  branch: string;
  year: string;
  college: string;
  studyMode: string;
  graduationYear: string;
  cgpa: number | null;
  percentage10: number | null;
  percentage12: number | null;
  achievements: string;
  incomeRange: string;
  category: string;
  disability: string;
  singleGirlChild: boolean;
  firstGeneration: boolean;
  interests: string[];
  preferences: string[];
  notificationsEnabled: boolean;
  preferredLanguage: LanguageCode;
  completionPercentage: number;
  completionTip: string;
  updatedAt: string;
}

export interface OpportunityDocument {
  id?: number;
  opportunityId?: string;
  documentName: string;
  required: boolean;
  description: string;
}

export interface Opportunity {
  id: string;
  title: string;
  organization: string;
  type: OpportunityType;
  description: string;
  benefits: string[];
  educationLevels: string[];
  degrees: string[];
  branches: string[];
  years: string[];
  gender: string; // 'Female' | 'All'
  minimumPercentage: number | null;
  minimumCgpa: number | null;
  incomeLimit: number | null; // Annual INR limit e.g. 800000
  states: string[]; // ['All India'] or specific states
  locationType: 'India' | 'State' | 'Remote' | 'International';
  ageMin: number | null;
  ageMax: number | null;
  categories: string[];
  specialConditions: string[];
  interests: string[];
  startDate: string;
  deadline: string;
  officialInfoUrl: string;
  officialApplicationUrl: string;
  sourceUrl: string;
  sourceType: 'Government Portal' | 'Official Institution' | 'Corporate Foundation' | 'University';
  verificationStatus: VerificationStatus;
  lastVerified: string;
  lastUpdated: string;
  status: 'active' | 'closing_soon' | 'expired' | 'needs_update';
  isDemoData: boolean;
  viewCount: number;
  saveCount: number;
  documents: OpportunityDocument[];
  notes?: string;
}

export interface EligibilityCheck {
  field: string;
  label: string;
  status: 'met' | 'missing_profile' | 'unmet' | 'info';
  detail: string;
}

export interface EligibilityEvaluation {
  classification: EligibilityClassification;
  summary: string;
  checks: EligibilityCheck[];
  missingConditions: string[];
}

export interface RecommendationScore {
  opportunity: Opportunity;
  eligibility: EligibilityEvaluation;
  profileRelevanceScore: number; // 0-100 internal score
  matchLabel: MatchLabel;
  semanticSimilarity: number;
  reasons: string[];
  cautions: string[];
  deadlineInfo: {
    daysRemaining: number | null;
    status: DeadlineStatus;
    label: string;
  };
  isSaved: boolean;
  applicationStatus?: ApplicationStatus;
}

export interface ApplicationTrackItem {
  id: string;
  userId: string;
  opportunityId: string;
  status: ApplicationStatus;
  notes: string;
  checklistState: Record<string, boolean>;
  updatedAt: string;
  opportunity?: Opportunity;
}

export interface ReminderItem {
  id: string;
  userId: string;
  opportunityId: string;
  daysBefore: number;
  reminderDate: string;
  notificationType: 'in_app' | 'email';
  status: 'scheduled' | 'triggered' | 'dismissed';
  opportunityTitle?: string;
  deadline?: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  opportunityId?: string;
  read: boolean;
  createdAt: string;
}

export interface VerificationLog {
  id: string;
  opportunityId: string;
  opportunityTitle?: string;
  adminId: string;
  action: string;
  notes: string;
  timestamp: string;
}

export interface AdminAnalytics {
  totalUsers: number;
  activeUsers: number;
  totalOpportunities: number;
  activeOpportunities: number;
  closingSoonCount: number;
  expiredOpportunities: number;
  pendingVerificationCount: number;
  needsUpdateCount: number;
  categoryCounts: { category: string; count: number }[];
  topSaved: { id: string; title: string; organization: string; saveCount: number }[];
  topViewed: { id: string; title: string; organization: string; viewCount: number }[];
  popularBranches: { branch: string; count: number }[];
  popularInterests: { interest: string; count: number }[];
}

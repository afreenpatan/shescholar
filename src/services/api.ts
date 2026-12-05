import type {
  AdminAnalytics,
  ApplicationStatus,
  ApplicationTrackItem,
  NotificationItem,
  Opportunity,
  RecommendationScore,
  ReminderItem,
  StudentProfile,
  UserAccount,
  VerificationLog,
  VerificationStatus,
} from '../types/sheScholar';

// Auth token is kept strictly in JS memory (never localStorage/sessionStorage)
let authToken: string | null = null;

export function setAuthToken(token: string | null): void {
  authToken = token;
}

export function getAuthToken(): string | null {
  return authToken;
}

async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  let res: Response;
  try {
    res = await fetch(path, { ...options, headers });
  } catch {
    throw new Error('Unable to connect right now. Please check your connection and try again.');
  }

  let data: Record<string, unknown> = {};
  try {
    data = (await res.json()) as Record<string, unknown>;
  } catch {
    // Non-JSON response
  }

  if (!res.ok) {
    const friendly =
      typeof data.error === 'string' && data.error.trim().length > 0
        ? data.error
        : 'Something went wrong while loading this information.';
    throw new Error(friendly);
  }
  return data as T;
}

export const api = {
  // Auth
  register: (email: string, password: string, name?: string) =>
    apiRequest<{ token: string; user: UserAccount; profile: StudentProfile | null }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, name }),
    }),

  login: (email: string, password: string) =>
    apiRequest<{ token: string; user: UserAccount; profile: StudentProfile | null }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  me: () => apiRequest<{ user: UserAccount; profile: StudentProfile | null }>('/api/auth/me'),

  // Admin auth
  adminAuthStatus: () =>
    apiRequest<{ configured: boolean; source: 'env' | 'claimed' | 'unclaimed' }>('/api/admin/auth-status'),

  adminClaim: (passcode: string) =>
    apiRequest<{ token: string; user: UserAccount }>('/api/admin/claim', {
      method: 'POST',
      body: JSON.stringify({ passcode }),
    }),

  adminLogin: (passcode: string) =>
    apiRequest<{ token: string; user: UserAccount }>('/api/admin/login', {
      method: 'POST',
      body: JSON.stringify({ passcode }),
    }),

  // Profile
  getProfile: () => apiRequest<{ profile: StudentProfile | null }>('/api/profile'),
  saveProfile: (profile: Partial<StudentProfile>) =>
    apiRequest<{ profile: StudentProfile }>('/api/profile', {
      method: 'PUT',
      body: JSON.stringify(profile),
    }),
  clearPersonalization: () =>
    apiRequest<{ ok: boolean; message: string }>('/api/profile/personalization', {
      method: 'DELETE',
    }),

  // Opportunities
  listOpportunities: (params: Record<string, string | number | boolean | undefined>) => {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== '' && v !== 'All') {
        sp.set(k, String(v));
      }
    }
    return apiRequest<{
      items: Array<{
        opportunity: Opportunity;
        eligibility: RecommendationScore['eligibility'];
        deadlineInfo: RecommendationScore['deadlineInfo'];
        isSaved: boolean;
        applicationStatus?: ApplicationStatus;
      }>;
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    }>(`/api/opportunities?${sp.toString()}`);
  },

  getOpportunity: (id: string) =>
    apiRequest<{
      opportunity: Opportunity;
      eligibility: RecommendationScore['eligibility'];
      deadlineInfo: RecommendationScore['deadlineInfo'];
      recommendation: RecommendationScore | null;
      isSaved: boolean;
      applicationStatus: ApplicationStatus | null;
    }>(`/api/opportunities/${encodeURIComponent(id)}`),

  getRecommendations: () =>
    apiRequest<{ recommendations: RecommendationScore[]; profile: StudentProfile | null }>('/api/recommendations'),

  // Saved
  getSaved: () =>
    apiRequest<{
      saved: Array<{ opportunity: Opportunity; deadlineInfo: RecommendationScore['deadlineInfo'] }>;
    }>('/api/saved'),

  saveOpportunity: (id: string) =>
    apiRequest<{ saved: boolean }>(`/api/opportunities/${encodeURIComponent(id)}/save`, { method: 'POST' }),

  unsaveOpportunity: (id: string) =>
    apiRequest<{ saved: boolean }>(`/api/opportunities/${encodeURIComponent(id)}/save`, { method: 'DELETE' }),

  // Application Tracker
  getApplications: () => apiRequest<{ applications: ApplicationTrackItem[] }>('/api/applications'),
  upsertApplication: (
    opportunityId: string,
    status: ApplicationStatus,
    notes: string,
    checklistState: Record<string, boolean>
  ) =>
    apiRequest<{ application: ApplicationTrackItem }>(`/api/applications/${encodeURIComponent(opportunityId)}`, {
      method: 'PUT',
      body: JSON.stringify({ status, notes, checklistState }),
    }),

  // Reminders & Notifications
  getReminders: () => apiRequest<{ reminders: ReminderItem[] }>('/api/reminders'),
  createReminder: (opportunityId: string, daysBefore: number) =>
    apiRequest<{ reminder: ReminderItem }>('/api/reminders', {
      method: 'POST',
      body: JSON.stringify({ opportunityId, daysBefore }),
    }),

  getNotifications: () => apiRequest<{ notifications: NotificationItem[] }>('/api/notifications'),
  markNotificationRead: (id: string) =>
    apiRequest<{ ok: boolean }>(`/api/notifications/${encodeURIComponent(id)}/read`, { method: 'POST' }),

  // Feedback
  submitFeedback: (opportunityId: string, useful: boolean, reason = '') =>
    apiRequest<{ ok: boolean }>('/api/feedback', {
      method: 'POST',
      body: JSON.stringify({ opportunityId, useful, reason }),
    }),

  // Voice & Assistant
  parseVoiceIntent: (transcript: string) =>
    apiRequest<{
      intent: {
        query: string;
        type?: string;
        branch?: string;
        year?: string;
        state?: string;
        gender?: string;
        educationLevel?: string;
        extractedSummary: string[];
      };
    }>('/api/voice-parse', {
      method: 'POST',
      body: JSON.stringify({ transcript }),
    }),

  askAssistant: (question: string) =>
    apiRequest<{
      answer: string;
      matchedOpportunities: Array<{
        id: string;
        title: string;
        organization: string;
        deadline: string;
        type: string;
      }>;
    }>('/api/assistant', {
      method: 'POST',
      body: JSON.stringify({ question }),
    }),

  // Admin
  getAdminOverview: () =>
    apiRequest<{ analytics: AdminAnalytics; logs: VerificationLog[] }>('/api/admin/overview'),
  getAdminOpportunities: () => apiRequest<{ opportunities: Opportunity[] }>('/api/admin/opportunities'),
  createOpportunity: (payload: Partial<Opportunity>) =>
    apiRequest<{ opportunity: Opportunity }>('/api/admin/opportunities', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateOpportunity: (id: string, payload: Partial<Opportunity>) =>
    apiRequest<{ opportunity: Opportunity }>(`/api/admin/opportunities/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  verifyOpportunity: (id: string, verificationStatus: VerificationStatus, notes: string) =>
    apiRequest<{ opportunity: Opportunity }>(`/api/admin/opportunities/${encodeURIComponent(id)}/verify`, {
      method: 'POST',
      body: JSON.stringify({ verificationStatus, notes }),
    }),
  deleteOpportunity: (id: string) =>
    apiRequest<{ deleted: boolean }>(`/api/admin/opportunities/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  runExpirySweep: () =>
    apiRequest<{ result: { expiredCount: number; closingSoonCount: number; needsUpdateCount: number } }>(
      '/api/admin/expiry-sweep',
      { method: 'POST' }
    ),
};

import crypto from 'node:crypto';
import express, { type Express } from 'express';
import {
  type AuthenticatedRequest,
  hashPassword,
  optionalAuth,
  rateLimit,
  requireAdmin,
  requireAuth,
  signSessionToken,
  verifyPassword,
} from './auth.js';
import { SheScholarDatabase } from './db.js';
import { calculateDeadlineInfo, evaluateEligibility } from './eligibility.js';
import {
  answerAssistantQuery,
  buildTermFrequencyVector,
  computeRecommendations,
  cosineSimilarity,
  extractVoiceIntent,
} from './recommendation.js';
import type { ApplicationStatus, Opportunity, VerificationStatus } from '../src/types/sheScholar.js';

function isValidHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function createSheScholarApp(database: SheScholarDatabase): Express {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Basic security headers (no X-Frame-Options to preserve iframe preview compatibility)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'SheScholar API', timestamp: new Date().toISOString() });
  });

  // --- AUTHENTICATION ---
  app.post('/api/auth/register', rateLimit(20, 60_000), (req, res) => {
    const email = String(req.body?.email ?? '').trim().toLowerCase();
    const password = String(req.body?.password ?? '');
    const name = String(req.body?.name ?? '').trim();

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (password.length < 8) {
      res.status(400).json({ error: 'Password must be at least 8 characters long.' });
      return;
    }

    const existing = database.db.prepare('SELECT id FROM users WHERE email = ?').get(email) as { id: string } | undefined;
    if (existing) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const userId = crypto.randomUUID();
    const now = new Date().toISOString();
    const passwordHash = hashPassword(password);

    database.db
      .prepare('INSERT INTO users (id, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?)')
      .run(userId, email, passwordHash, 'student', now);

    if (name) {
      database.upsertProfile(userId, { name });
    }

    const token = signSessionToken({ userId, email, role: 'student' });
    const profile = database.getProfileByUserId(userId);
    res.status(201).json({
      token,
      user: { id: userId, email, role: 'student', createdAt: now },
      profile,
    });
  });

  app.post('/api/auth/login', rateLimit(30, 60_000), (req, res) => {
    const email = String(req.body?.email ?? '').trim().toLowerCase();
    const password = String(req.body?.password ?? '');

    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }

    const user = database.db
      .prepare('SELECT id, email, password_hash, role, created_at FROM users WHERE email = ?')
      .get(email) as { id: string; email: string; password_hash: string; role: 'student' | 'admin'; created_at: string } | undefined;

    if (!user || !verifyPassword(password, user.password_hash)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const token = signSessionToken({ userId: user.id, email: user.email, role: user.role });
    const profile = database.getProfileByUserId(user.id);
    res.json({
      token,
      user: { id: user.id, email: user.email, role: user.role, createdAt: user.created_at },
      profile,
    });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res) => {
    const profile = database.getProfileByUserId(req.user!.userId);
    res.json({
      user: { id: req.user!.userId, email: req.user!.email, role: req.user!.role },
      profile,
    });
  });

  // Admin passcode status + first-run claim (no hardcoded passwords!)
  app.get('/api/admin/auth-status', (_req, res) => {
    const envConfigured = Boolean(process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0);
    const dbRow = database.db
      .prepare("SELECT value FROM admin_config WHERE key = 'admin_passcode_hash'")
      .get() as { value: string } | undefined;
    res.json({
      configured: envConfigured || Boolean(dbRow),
      source: envConfigured ? 'env' : dbRow ? 'claimed' : 'unclaimed',
    });
  });

  app.post('/api/admin/claim', rateLimit(10, 60_000), (req, res) => {
    const envPass = process.env.ADMIN_PASSCODE?.trim();
    if (envPass) {
      res.status(409).json({ error: 'Admin passcode is already managed via server configuration.' });
      return;
    }
    const existing = database.db
      .prepare("SELECT value FROM admin_config WHERE key = 'admin_passcode_hash'")
      .get() as { value: string } | undefined;
    if (existing) {
      res.status(409).json({ error: 'Admin passcode has already been claimed. Please sign in.' });
      return;
    }

    const passcode = String(req.body?.passcode ?? '');
    if (passcode.length < 8) {
      res.status(400).json({ error: 'Admin passcode must be at least 8 characters.' });
      return;
    }

    const hash = hashPassword(passcode);
    const now = new Date().toISOString();
    database.db
      .prepare("INSERT INTO admin_config (key, value, updated_at) VALUES ('admin_passcode_hash', ?, ?)")
      .run(hash, now);

    const token = signSessionToken({ userId: 'admin-root', email: 'admin@shescholar.local', role: 'admin' });
    res.status(201).json({
      token,
      user: { id: 'admin-root', email: 'admin@shescholar.local', role: 'admin', createdAt: now },
    });
  });

  app.post('/api/admin/login', rateLimit(15, 60_000), (req, res) => {
    const passcode = String(req.body?.passcode ?? '');
    const envPass = process.env.ADMIN_PASSCODE?.trim();

    let authorized = false;
    if (envPass) {
      const a = Buffer.from(passcode);
      const b = Buffer.from(envPass);
      authorized = a.length === b.length && crypto.timingSafeEqual(a, b);
    } else {
      const row = database.db
        .prepare("SELECT value FROM admin_config WHERE key = 'admin_passcode_hash'")
        .get() as { value: string } | undefined;
      if (!row) {
        res.status(400).json({ error: 'No admin passcode configured yet. Claim the first-run passcode first.' });
        return;
      }
      authorized = verifyPassword(passcode, row.value);
    }

    if (!authorized) {
      res.status(401).json({ error: 'Invalid admin passcode.' });
      return;
    }

    const token = signSessionToken({ userId: 'admin-root', email: 'admin@shescholar.local', role: 'admin' });
    res.json({
      token,
      user: { id: 'admin-root', email: 'admin@shescholar.local', role: 'admin', createdAt: new Date().toISOString() },
    });
  });

  // --- PROFILE ---
  app.get('/api/profile', requireAuth, (req: AuthenticatedRequest, res) => {
    const profile = database.getProfileByUserId(req.user!.userId);
    res.json({ profile });
  });

  app.post('/api/profile', requireAuth, (req: AuthenticatedRequest, res) => {
    const profile = database.upsertProfile(req.user!.userId, req.body ?? {});
    res.status(201).json({ profile });
  });

  app.put('/api/profile', requireAuth, (req: AuthenticatedRequest, res) => {
    const profile = database.upsertProfile(req.user!.userId, req.body ?? {});
    res.json({ profile });
  });

  app.delete('/api/profile/personalization', requireAuth, (req: AuthenticatedRequest, res) => {
    database.clearPersonalization(req.user!.userId);
    res.json({ ok: true, message: 'Personalization feedback history cleared.' });
  });

  // --- OPPORTUNITIES (Paginated + Filtered + Semantic Search) ---
  app.get('/api/opportunities', optionalAuth, (req: AuthenticatedRequest, res) => {
    try {
      const q = String(req.query.q ?? '').trim();
      const type = String(req.query.type ?? '').trim();
      const field = String(req.query.field ?? '').trim();
      const eligibilityFilter = String(req.query.eligibility ?? '').trim();
      const location = String(req.query.location ?? '').trim();
      const deadline = String(req.query.deadline ?? '').trim();
      const verification = String(req.query.verification ?? '').trim();
      const includeUnverified = req.query.includeUnverified === 'true';
      const page = Math.max(1, Number(req.query.page ?? 1) || 1);
      const limit = Math.min(50, Math.max(1, Number(req.query.limit ?? 20) || 20));

      const all = database.getAllOpportunities();
      const userProfile = req.user ? database.getProfileByUserId(req.user.userId) : null;
      const savedIds = req.user ? database.getSavedIds(req.user.userId) : new Set<string>();
      const apps = req.user ? database.getApplications(req.user.userId) : [];
      const appMap = new Map(apps.map((a) => [a.opportunityId, a.status]));

      const qVec = q ? buildTermFrequencyVector(q) : null;

      let filtered = all.filter((o) => {
        if (!includeUnverified && o.verificationStatus !== 'VERIFIED_OFFICIAL' && o.verificationStatus !== 'VERIFIED_ORGANIZATION') {
          return false;
        }
        if (deadline !== 'expired' && (o.status === 'expired' || o.verificationStatus === 'EXPIRED')) {
          return false;
        }
        if (type && type !== 'All' && o.type.toLowerCase() !== type.toLowerCase()) return false;
        if (field && field !== 'All') {
          const fl = field.toLowerCase();
          const inBranch = o.branches.some((b) => b.toLowerCase().includes(fl) || b.toLowerCase() === 'all branches');
          const inInterest = o.interests.some((i) => i.toLowerCase().includes(fl));
          if (!inBranch && !inInterest) return false;
        }
        if (eligibilityFilter && eligibilityFilter !== 'All') {
          const el = eligibilityFilter.toLowerCase();
          if (el === 'women only' && o.gender.toLowerCase() !== 'female') return false;
          if (el === 'open to all' && o.gender.toLowerCase() !== 'all') return false;
          if (el === 'undergraduate' && !o.educationLevels.some((e) => e.toLowerCase() === 'undergraduate')) return false;
          if (el === 'postgraduate' && !o.educationLevels.some((e) => e.toLowerCase() === 'postgraduate')) return false;
        }
        if (location && location !== 'All') {
          const loc = location.toLowerCase();
          const matchesLoc =
            o.locationType.toLowerCase() === loc || o.states.some((s) => s.toLowerCase().includes(loc));
          if (!matchesLoc) return false;
        }
        if (verification && verification !== 'All') {
          if (verification === 'Verified official' && o.verificationStatus !== 'VERIFIED_OFFICIAL') return false;
          if (verification === 'Verified organization' && o.verificationStatus !== 'VERIFIED_ORGANIZATION') return false;
        }
        if (deadline && deadline !== 'All') {
          const info = calculateDeadlineInfo(o.deadline);
          if (deadline === 'closing_today' && info.daysRemaining !== 0) return false;
          if (deadline === 'closing_week' && (info.daysRemaining === null || info.daysRemaining < 0 || info.daysRemaining > 7)) {
            return false;
          }
          if (deadline === 'closing_month' && (info.daysRemaining === null || info.daysRemaining < 0 || info.daysRemaining > 30)) {
            return false;
          }
          if (deadline === 'later' && (info.daysRemaining === null || info.daysRemaining <= 30)) return false;
        }
        return true;
      });

      // Semantic + keyword matching for search query
      let scoreByOppId = new Map<string, number>();
      if (q && qVec) {
        const ql = q.toLowerCase();
        filtered = filtered
          .map((o) => {
            const oppVec = database.embeddingCache.get(o.id) ?? {};
            const sem = cosineSimilarity(qVec, oppVec);
            const directHit =
              o.title.toLowerCase().includes(ql) ||
              o.organization.toLowerCase().includes(ql) ||
              o.type.toLowerCase().includes(ql) ||
              o.description.toLowerCase().includes(ql) ||
              o.branches.some((b) => b.toLowerCase().includes(ql)) ||
              o.interests.some((i) => i.toLowerCase().includes(ql)) ||
              o.states.some((s) => s.toLowerCase().includes(ql));
            const combined = sem + (directHit ? 0.55 : 0);
            scoreByOppId.set(o.id, combined);
            return { o, combined };
          })
          .filter((item) => item.combined > 0.08)
          .sort((a, b) => b.combined - a.combined)
          .map((item) => item.o);
      }

      const total = filtered.length;
      const totalPages = Math.max(1, Math.ceil(total / limit));
      const paged = filtered.slice((page - 1) * limit, page * limit);

      const items = paged.map((opp) => {
        const evalRes = evaluateEligibility(userProfile, opp);
        const deadlineInfo = calculateDeadlineInfo(opp.deadline);
        return {
          opportunity: opp,
          eligibility: evalRes,
          deadlineInfo,
          isSaved: savedIds.has(opp.id),
          applicationStatus: appMap.get(opp.id),
        };
      });

      res.json({ items, total, page, limit, totalPages });
    } catch (err) {
      console.error('Error listing opportunities:', err);
      res.status(500).json({ error: 'Something went wrong while loading opportunities.' });
    }
  });

  app.get('/api/opportunities/:id', optionalAuth, (req: AuthenticatedRequest, res) => {
    const id = String(req.params.id);
    const opp = database.getOpportunityById(id);
    if (!opp) {
      res.status(404).json({ error: 'Opportunity not found.' });
      return;
    }
    database.incrementViewCount(id);
    const userProfile = req.user ? database.getProfileByUserId(req.user.userId) : null;
    const savedIds = req.user ? database.getSavedIds(req.user.userId) : new Set<string>();
    const apps = req.user ? database.getApplications(req.user.userId) : [];
    const appMap = new Map(apps.map((a) => [a.opportunityId, a.status]));
    const recs = computeRecommendations(
      userProfile,
      [opp],
      database.embeddingCache,
      savedIds,
      appMap
    );
    const eligibility = evaluateEligibility(userProfile, opp);
    const deadlineInfo = calculateDeadlineInfo(opp.deadline);

    res.json({
      opportunity: opp,
      eligibility,
      deadlineInfo,
      recommendation: recs[0] ?? null,
      isSaved: savedIds.has(opp.id),
      applicationStatus: appMap.get(opp.id) ?? null,
    });
  });

  // --- RECOMMENDATIONS ---
  app.get('/api/recommendations', requireAuth, (req: AuthenticatedRequest, res) => {
    const profile = database.getProfileByUserId(req.user!.userId);
    const all = database.getAllOpportunities();
    const savedIds = database.getSavedIds(req.user!.userId);
    const apps = database.getApplications(req.user!.userId);
    const appMap = new Map(apps.map((a) => [a.opportunityId, a.status]));

    const fbRows = database.db
      .prepare(
        `SELECT rf.opportunity_id, o.type
         FROM recommendation_feedback rf
         JOIN opportunities o ON rf.opportunity_id = o.id
         WHERE rf.user_id = ? AND rf.useful = 0`
      )
      .all(req.user!.userId) as Array<{ opportunity_id: string; type: string }>;

    const dislikedIds = new Set<string>();
    const dislikedTypes = new Map<string, number>();
    for (const r of fbRows) {
      dislikedIds.add(r.opportunity_id);
      dislikedTypes.set(r.type, (dislikedTypes.get(r.type) ?? 0) + 1);
    }

    const recommendations = computeRecommendations(
      profile,
      all,
      database.embeddingCache,
      savedIds,
      appMap,
      { dislikedIds, dislikedTypes }
    );

    res.json({ recommendations, profile });
  });

  // --- SAVED OPPORTUNITIES ---
  app.get('/api/saved', requireAuth, (req: AuthenticatedRequest, res) => {
    const savedIds = database.getSavedIds(req.user!.userId);
    const all = database.getAllOpportunities();
    const saved = all
      .filter((o) => savedIds.has(o.id))
      .map((o) => ({
        opportunity: o,
        deadlineInfo: calculateDeadlineInfo(o.deadline),
      }));
    res.json({ saved });
  });

  app.post('/api/opportunities/:id/save', requireAuth, (req: AuthenticatedRequest, res) => {
    const oppId = String(req.params.id);
    if (!database.getOpportunityById(oppId)) {
      res.status(404).json({ error: 'Opportunity not found.' });
      return;
    }
    database.saveOpportunity(req.user!.userId, oppId);
    res.json({ saved: true });
  });

  app.delete('/api/opportunities/:id/save', requireAuth, (req: AuthenticatedRequest, res) => {
    database.unsaveOpportunity(req.user!.userId, String(req.params.id));
    res.json({ saved: false });
  });

  // --- APPLICATION TRACKER ---
  app.get('/api/applications', requireAuth, (req: AuthenticatedRequest, res) => {
    const applications = database.getApplications(req.user!.userId);
    res.json({ applications });
  });

  app.post('/api/applications', requireAuth, (req: AuthenticatedRequest, res) => {
    const opportunityId = String(req.body?.opportunityId ?? '');
    const status = (req.body?.status ?? 'Planning to apply') as ApplicationStatus;
    const notes = String(req.body?.notes ?? '');
    const checklistState = (req.body?.checklistState ?? {}) as Record<string, boolean>;

    if (!database.getOpportunityById(opportunityId)) {
      res.status(404).json({ error: 'Opportunity not found.' });
      return;
    }
    const item = database.upsertApplication(req.user!.userId, opportunityId, status, notes, checklistState);
    res.status(201).json({ application: item });
  });

  app.put('/api/applications/:opportunityId', requireAuth, (req: AuthenticatedRequest, res) => {
    const opportunityId = String(req.params.opportunityId);
    const status = (req.body?.status ?? 'Saved') as ApplicationStatus;
    const notes = String(req.body?.notes ?? '');
    const checklistState = (req.body?.checklistState ?? {}) as Record<string, boolean>;

    if (!database.getOpportunityById(opportunityId)) {
      res.status(404).json({ error: 'Opportunity not found.' });
      return;
    }
    const item = database.upsertApplication(req.user!.userId, opportunityId, status, notes, checklistState);
    res.json({ application: item });
  });

  // --- REMINDERS & NOTIFICATIONS ---
  app.get('/api/reminders', requireAuth, (req: AuthenticatedRequest, res) => {
    res.json({ reminders: database.getReminders(req.user!.userId) });
  });

  app.post('/api/reminders', requireAuth, (req: AuthenticatedRequest, res) => {
    const opportunityId = String(req.body?.opportunityId ?? '');
    const daysBefore = Number(req.body?.daysBefore ?? 7);
    if (![1, 3, 7, 14, 30].includes(daysBefore)) {
      res.status(400).json({ error: 'Choose 1, 3, 7, 14, or 30 days before deadline.' });
      return;
    }
    try {
      const reminder = database.createReminder(req.user!.userId, opportunityId, daysBefore);
      res.status(201).json({ reminder });
    } catch {
      res.status(404).json({ error: 'Opportunity not found.' });
    }
  });

  app.get('/api/notifications', requireAuth, (req: AuthenticatedRequest, res) => {
    const notifications = database.getNotifications(req.user!.userId);
    res.json({ notifications });
  });

  app.post('/api/notifications/:id/read', requireAuth, (req: AuthenticatedRequest, res) => {
    database.markNotificationRead(req.user!.userId, String(req.params.id));
    res.json({ ok: true });
  });

  // --- FEEDBACK ---
  app.post('/api/feedback', requireAuth, (req: AuthenticatedRequest, res) => {
    const opportunityId = String(req.body?.opportunityId ?? '');
    const useful = Boolean(req.body?.useful);
    const reason = String(req.body?.reason ?? '').slice(0, 200);
    if (!opportunityId) {
      res.status(400).json({ error: 'Opportunity ID is required.' });
      return;
    }
    database.addFeedback(req.user!.userId, opportunityId, useful, reason);
    res.status(201).json({ ok: true });
  });

  // --- VOICE INTENT & ASSISTANT ---
  app.post('/api/voice-parse', optionalAuth, (req, res) => {
    const transcript = String(req.body?.transcript ?? '').trim();
    if (!transcript) {
      res.status(400).json({ error: 'Transcript is required.' });
      return;
    }
    res.json({ intent: extractVoiceIntent(transcript) });
  });

  app.post('/api/assistant', optionalAuth, rateLimit(40, 60_000), (req: AuthenticatedRequest, res) => {
    const question = String(req.body?.question ?? '').trim();
    const profile = req.user ? database.getProfileByUserId(req.user.userId) : null;
    const all = database.getAllOpportunities();
    const response = answerAssistantQuery(question, profile, all, database.embeddingCache);
    res.json(response);
  });

  // --- ADMIN ROUTES (Protected) ---
  app.get('/api/admin/overview', requireAdmin, (_req, res) => {
    res.json({
      analytics: database.getAdminAnalytics(),
      logs: database.getVerificationLogs(),
    });
  });

  app.get('/api/admin/opportunities', requireAdmin, (_req, res) => {
    res.json({ opportunities: database.getAllOpportunities() });
  });

  app.post('/api/admin/opportunities', requireAdmin, (req: AuthenticatedRequest, res) => {
    const body = req.body as Partial<Opportunity>;
    if (!body.title || !body.organization || !body.deadline) {
      res.status(400).json({ error: 'Title, organization, and deadline are required.' });
      return;
    }
    if (
      !isValidHttpUrl(String(body.officialInfoUrl ?? '')) ||
      !isValidHttpUrl(String(body.officialApplicationUrl ?? ''))
    ) {
      res.status(400).json({ error: 'Official information and application URLs must be valid http/https links.' });
      return;
    }
    const created = database.upsertOpportunity(body, req.user!.userId, 'CREATED');
    res.status(201).json({ opportunity: created });
  });

  app.put('/api/admin/opportunities/:id', requireAdmin, (req: AuthenticatedRequest, res) => {
    const id = String(req.params.id);
    const body = req.body as Partial<Opportunity>;
    if (!database.getOpportunityById(id)) {
      res.status(404).json({ error: 'Opportunity not found.' });
      return;
    }
    if (body.officialInfoUrl && !isValidHttpUrl(body.officialInfoUrl)) {
      res.status(400).json({ error: 'Official information URL must be a valid http/https link.' });
      return;
    }
    if (body.officialApplicationUrl && !isValidHttpUrl(body.officialApplicationUrl)) {
      res.status(400).json({ error: 'Official application URL must be a valid http/https link.' });
      return;
    }
    const updated = database.upsertOpportunity({ ...body, id }, req.user!.userId, 'UPDATED');
    res.json({ opportunity: updated });
  });

  app.post('/api/admin/opportunities/:id/verify', requireAdmin, (req: AuthenticatedRequest, res) => {
    const id = String(req.params.id);
    const existing = database.getOpportunityById(id);
    if (!existing) {
      res.status(404).json({ error: 'Opportunity not found.' });
      return;
    }
    const verificationStatus = (req.body?.verificationStatus ?? 'VERIFIED_OFFICIAL') as VerificationStatus;
    const notes = String(req.body?.notes ?? '');
    const status = verificationStatus === 'EXPIRED' ? 'expired' : 'active';
    const updated = database.upsertOpportunity(
      {
        id,
        verificationStatus,
        status,
        lastVerified: new Date().toISOString().slice(0, 10),
        notes,
      },
      req.user!.userId,
      `STATUS_${verificationStatus}`
    );
    res.json({ opportunity: updated });
  });

  app.delete('/api/admin/opportunities/:id', requireAdmin, (req, res) => {
    const ok = database.deleteOpportunity(String(req.params.id));
    if (!ok) {
      res.status(404).json({ error: 'Opportunity not found.' });
      return;
    }
    res.json({ deleted: true });
  });

  app.post('/api/admin/expiry-sweep', requireAdmin, (_req, res) => {
    const result = database.runExpirySweep();
    res.json({ result });
  });

  return app;
}

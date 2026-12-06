import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import type {
  AdminAnalytics,
  ApplicationStatus,
  ApplicationTrackItem,
  NotificationItem,
  Opportunity,
  OpportunityDocument,
  ReminderItem,
  StudentProfile,
  VerificationLog,
  VerificationStatus,
} from '../src/types/sheScholar.js';
import { calculateDeadlineInfo, calculateProfileCompletion } from './eligibility.js';
import { buildOpportunityEmbeddingText, buildTermFrequencyVector } from './recommendation.js';
import { getSeedOpportunities } from './seedData.js';

export class SheScholarDatabase {
  public db: DatabaseSync;
  public embeddingCache: Map<string, Record<string, number>> = new Map();

  constructor(dbPath?: string) {
    const defaultLocal = path.resolve(process.cwd(), 'data/shescholar.db');
    const isServerless = Boolean(process.env.VERCEL || process.env.VERCEL_ENV);
    let targetPath =
      dbPath ??
      process.env.SQLITE_DB_PATH ??
      (isServerless ? '/tmp/shescholar.db' : defaultLocal);

    if (targetPath !== ':memory:') {
      try {
        fs.mkdirSync(path.dirname(targetPath), { recursive: true });
      } catch {
        targetPath = '/tmp/shescholar.db';
        try {
          fs.mkdirSync(path.dirname(targetPath), { recursive: true });
        } catch {
          targetPath = ':memory:';
        }
      }
    }

    try {
      this.db = new DatabaseSync(targetPath);
    } catch {
      this.db = new DatabaseSync(':memory:');
    }
    this.initSchema();
    this.seedInitialOpportunities();
    this.runExpirySweep();
    this.loadEmbeddingsIntoMemory();
  }

  private initSchema(): void {
    this.db.exec(`
      PRAGMA foreign_keys = ON;

      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'student',
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS admin_config (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS student_profiles (
        id TEXT PRIMARY KEY,
        user_id TEXT UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        name TEXT NOT NULL,
        age_range TEXT DEFAULT '',
        gender TEXT DEFAULT '',
        state TEXT DEFAULT '',
        district TEXT DEFAULT '',
        city TEXT DEFAULT '',
        education_level TEXT DEFAULT '',
        degree TEXT DEFAULT '',
        branch TEXT DEFAULT '',
        year TEXT DEFAULT '',
        college TEXT DEFAULT '',
        study_mode TEXT DEFAULT 'Full-time',
        graduation_year TEXT DEFAULT '',
        cgpa REAL,
        percentage_10 REAL,
        percentage_12 REAL,
        achievements TEXT DEFAULT '',
        income_range TEXT DEFAULT '',
        category TEXT DEFAULT '',
        disability TEXT DEFAULT 'None',
        single_girl_child INTEGER DEFAULT 0,
        first_generation INTEGER DEFAULT 0,
        interests TEXT DEFAULT '[]',
        preferences TEXT DEFAULT '[]',
        notifications_enabled INTEGER DEFAULT 1,
        preferred_language TEXT DEFAULT 'en',
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS opportunities (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        organization TEXT NOT NULL,
        type TEXT NOT NULL,
        description TEXT NOT NULL,
        benefits TEXT DEFAULT '[]',
        education_levels TEXT DEFAULT '[]',
        degrees TEXT DEFAULT '[]',
        branches TEXT DEFAULT '[]',
        years TEXT DEFAULT '[]',
        gender TEXT DEFAULT 'All',
        minimum_percentage REAL,
        minimum_cgpa REAL,
        income_limit INTEGER,
        states TEXT DEFAULT '["All India"]',
        location_type TEXT DEFAULT 'India',
        age_min INTEGER,
        age_max INTEGER,
        categories TEXT DEFAULT '["All"]',
        special_conditions TEXT DEFAULT '[]',
        interests TEXT DEFAULT '[]',
        start_date TEXT DEFAULT '',
        deadline TEXT NOT NULL,
        official_info_url TEXT NOT NULL,
        official_application_url TEXT NOT NULL,
        source_url TEXT NOT NULL,
        source_type TEXT NOT NULL,
        verification_status TEXT NOT NULL DEFAULT 'PENDING_VERIFICATION',
        last_verified TEXT DEFAULT '',
        last_updated TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'active',
        is_demo_data INTEGER NOT NULL DEFAULT 1,
        view_count INTEGER NOT NULL DEFAULT 0,
        save_count INTEGER NOT NULL DEFAULT 0,
        embedding_json TEXT DEFAULT '{}',
        notes TEXT DEFAULT '',
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS opportunity_documents (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        opportunity_id TEXT NOT NULL REFERENCES opportunities(id) ON DELETE CASCADE,
        document_name TEXT NOT NULL,
        required INTEGER NOT NULL DEFAULT 1,
        description TEXT DEFAULT ''
      );

      CREATE TABLE IF NOT EXISTS saved_opportunities (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        opportunity_id TEXT NOT NULL REFERENCES opportunities(id) ON DELETE CASCADE,
        created_at TEXT NOT NULL,
        UNIQUE(user_id, opportunity_id)
      );

      CREATE TABLE IF NOT EXISTS application_tracking (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        opportunity_id TEXT NOT NULL REFERENCES opportunities(id) ON DELETE CASCADE,
        status TEXT NOT NULL DEFAULT 'Saved',
        notes TEXT DEFAULT '',
        checklist_state TEXT DEFAULT '{}',
        updated_at TEXT NOT NULL,
        UNIQUE(user_id, opportunity_id)
      );

      CREATE TABLE IF NOT EXISTS reminders (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        opportunity_id TEXT NOT NULL REFERENCES opportunities(id) ON DELETE CASCADE,
        days_before INTEGER NOT NULL,
        reminder_date TEXT NOT NULL,
        notification_type TEXT NOT NULL DEFAULT 'in_app',
        status TEXT NOT NULL DEFAULT 'scheduled'
      );

      CREATE TABLE IF NOT EXISTS notifications (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        title TEXT NOT NULL,
        message TEXT NOT NULL,
        opportunity_id TEXT,
        read INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS verification_logs (
        id TEXT PRIMARY KEY,
        opportunity_id TEXT NOT NULL REFERENCES opportunities(id) ON DELETE CASCADE,
        admin_id TEXT NOT NULL,
        action TEXT NOT NULL,
        notes TEXT DEFAULT '',
        timestamp TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS recommendation_feedback (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        opportunity_id TEXT NOT NULL REFERENCES opportunities(id) ON DELETE CASCADE,
        useful INTEGER NOT NULL,
        reason TEXT DEFAULT '',
        created_at TEXT NOT NULL
      );
    `);
  }

  private seedInitialOpportunities(): void {
    const countRow = this.db.prepare('SELECT COUNT(*) as cnt FROM opportunities').get() as { cnt: number };
    if (countRow.cnt > 0) return;

    const now = new Date().toISOString();
    const seeds = getSeedOpportunities();
    const insertOpp = this.db.prepare(`
      INSERT INTO opportunities (
        id, title, organization, type, description, benefits, education_levels, degrees, branches, years,
        gender, minimum_percentage, minimum_cgpa, income_limit, states, location_type, age_min, age_max,
        categories, special_conditions, interests, start_date, deadline, official_info_url,
        official_application_url, source_url, source_type, verification_status, last_verified, last_updated,
        status, is_demo_data, view_count, save_count, embedding_json, notes, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const insertDoc = this.db.prepare(
      'INSERT INTO opportunity_documents (opportunity_id, document_name, required, description) VALUES (?, ?, ?, ?)'
    );

    for (const s of seeds) {
      const oppFull: Opportunity = { ...s, viewCount: Math.floor(Math.random() * 140) + 25, saveCount: Math.floor(Math.random() * 45) + 5 };
      const vec = buildTermFrequencyVector(buildOpportunityEmbeddingText(oppFull));
      insertOpp.run(
        s.id,
        s.title,
        s.organization,
        s.type,
        s.description,
        JSON.stringify(s.benefits),
        JSON.stringify(s.educationLevels),
        JSON.stringify(s.degrees),
        JSON.stringify(s.branches),
        JSON.stringify(s.years),
        s.gender,
        s.minimumPercentage,
        s.minimumCgpa,
        s.incomeLimit,
        JSON.stringify(s.states),
        s.locationType,
        s.ageMin,
        s.ageMax,
        JSON.stringify(s.categories),
        JSON.stringify(s.specialConditions),
        JSON.stringify(s.interests),
        s.startDate,
        s.deadline,
        s.officialInfoUrl,
        s.officialApplicationUrl,
        s.sourceUrl,
        s.sourceType,
        s.verificationStatus,
        s.lastVerified,
        s.lastUpdated,
        s.status,
        s.isDemoData ? 1 : 0,
        oppFull.viewCount,
        oppFull.saveCount,
        JSON.stringify(vec),
        s.notes ?? '',
        now,
        now
      );

      for (const doc of s.documents) {
        insertDoc.run(s.id, doc.documentName, doc.required ? 1 : 0, doc.description);
      }
    }
  }

  public loadEmbeddingsIntoMemory(): void {
    const rows = this.db.prepare('SELECT id, embedding_json FROM opportunities').all() as Array<{
      id: string;
      embedding_json: string;
    }>;
    this.embeddingCache.clear();
    for (const row of rows) {
      try {
        this.embeddingCache.set(row.id, JSON.parse(row.embedding_json || '{}'));
      } catch {
        this.embeddingCache.set(row.id, {});
      }
    }
  }

  public runExpirySweep(): { expiredCount: number; closingSoonCount: number; needsUpdateCount: number } {
    const rows = this.db
      .prepare('SELECT id, deadline, status, verification_status, last_verified FROM opportunities')
      .all() as Array<{
      id: string;
      deadline: string;
      status: string;
      verification_status: string;
      last_verified: string;
    }>;

    let expiredCount = 0;
    let closingSoonCount = 0;
    let needsUpdateCount = 0;
    const nowIso = new Date().toISOString();
    const updateStmt = this.db.prepare(
      'UPDATE opportunities SET status = ?, verification_status = ?, updated_at = ? WHERE id = ?'
    );

    for (const row of rows) {
      const info = calculateDeadlineInfo(row.deadline);
      let nextStatus = row.status;
      let nextVerification = row.verification_status;

      if (info.status === 'closed') {
        nextStatus = 'expired';
        nextVerification = 'EXPIRED';
        expiredCount++;
      } else if (info.daysRemaining !== null && info.daysRemaining <= 7) {
        nextStatus = 'closing_soon';
        closingSoonCount++;
      } else if (row.last_verified) {
        const lastVerMs = Date.parse(row.last_verified);
        const ageDays = Number.isNaN(lastVerMs) ? 0 : (Date.now() - lastVerMs) / (1000 * 60 * 60 * 24);
        if (ageDays > 90 && row.verification_status !== 'PENDING_VERIFICATION') {
          nextStatus = 'needs_update';
          nextVerification = 'NEEDS_UPDATE';
          needsUpdateCount++;
        } else if (row.status === 'expired') {
          nextStatus = 'active';
        }
      }

      if (nextStatus !== row.status || nextVerification !== row.verification_status) {
        updateStmt.run(nextStatus, nextVerification, nowIso, row.id);
      }
    }
    return { expiredCount, closingSoonCount, needsUpdateCount };
  }

  private mapOpportunityRow(row: Record<string, unknown>, docs: OpportunityDocument[]): Opportunity {
    return {
      id: String(row.id),
      title: String(row.title),
      organization: String(row.organization),
      type: String(row.type) as Opportunity['type'],
      description: String(row.description),
      benefits: JSON.parse(String(row.benefits || '[]')),
      educationLevels: JSON.parse(String(row.education_levels || '[]')),
      degrees: JSON.parse(String(row.degrees || '[]')),
      branches: JSON.parse(String(row.branches || '[]')),
      years: JSON.parse(String(row.years || '[]')),
      gender: String(row.gender || 'All'),
      minimumPercentage: row.minimum_percentage === null ? null : Number(row.minimum_percentage),
      minimumCgpa: row.minimum_cgpa === null ? null : Number(row.minimum_cgpa),
      incomeLimit: row.income_limit === null ? null : Number(row.income_limit),
      states: JSON.parse(String(row.states || '["All India"]')),
      locationType: String(row.location_type || 'India') as Opportunity['locationType'],
      ageMin: row.age_min === null ? null : Number(row.age_min),
      ageMax: row.age_max === null ? null : Number(row.age_max),
      categories: JSON.parse(String(row.categories || '["All"]')),
      specialConditions: JSON.parse(String(row.special_conditions || '[]')),
      interests: JSON.parse(String(row.interests || '[]')),
      startDate: String(row.start_date || ''),
      deadline: String(row.deadline),
      officialInfoUrl: String(row.official_info_url),
      officialApplicationUrl: String(row.official_application_url),
      sourceUrl: String(row.source_url),
      sourceType: String(row.source_type) as Opportunity['sourceType'],
      verificationStatus: String(row.verification_status) as VerificationStatus,
      lastVerified: String(row.last_verified || ''),
      lastUpdated: String(row.last_updated || ''),
      status: String(row.status) as Opportunity['status'],
      isDemoData: Boolean(row.is_demo_data),
      viewCount: Number(row.view_count || 0),
      saveCount: Number(row.save_count || 0),
      notes: String(row.notes || ''),
      documents: docs,
    };
  }

  public getAllOpportunities(): Opportunity[] {
    const rows = this.db.prepare('SELECT * FROM opportunities ORDER BY deadline ASC').all() as Array<
      Record<string, unknown>
    >;
    const docRows = this.db.prepare('SELECT * FROM opportunity_documents').all() as Array<{
      id: number;
      opportunity_id: string;
      document_name: string;
      required: number;
      description: string;
    }>;
    const docsByOpp = new Map<string, OpportunityDocument[]>();
    for (const d of docRows) {
      const list = docsByOpp.get(d.opportunity_id) ?? [];
      list.push({
        id: d.id,
        opportunityId: d.opportunity_id,
        documentName: d.document_name,
        required: Boolean(d.required),
        description: d.description,
      });
      docsByOpp.set(d.opportunity_id, list);
    }
    return rows.map((r) => this.mapOpportunityRow(r, docsByOpp.get(String(r.id)) ?? []));
  }

  public getOpportunityById(id: string): Opportunity | null {
    const row = this.db.prepare('SELECT * FROM opportunities WHERE id = ?').get(id) as
      | Record<string, unknown>
      | undefined;
    if (!row) return null;
    const docs = (
      this.db.prepare('SELECT * FROM opportunity_documents WHERE opportunity_id = ?').all(id) as Array<{
        id: number;
        opportunity_id: string;
        document_name: string;
        required: number;
        description: string;
      }>
    ).map((d) => ({
      id: d.id,
      opportunityId: d.opportunity_id,
      documentName: d.document_name,
      required: Boolean(d.required),
      description: d.description,
    }));
    return this.mapOpportunityRow(row, docs);
  }

  public incrementViewCount(id: string): void {
    this.db.prepare('UPDATE opportunities SET view_count = view_count + 1 WHERE id = ?').run(id);
  }

  public upsertOpportunity(input: Partial<Opportunity> & { id?: string }, adminId: string, actionLabel: string): Opportunity {
    const id = input.id && input.id.trim() ? input.id.trim() : `opp-${crypto.randomUUID().slice(0, 8)}`;
    const existing = this.getOpportunityById(id);
    const now = new Date().toISOString();
    const today = now.slice(0, 10);

    const merged: Opportunity = {
      id,
      title: input.title ?? existing?.title ?? 'Untitled Opportunity',
      organization: input.organization ?? existing?.organization ?? '',
      type: input.type ?? existing?.type ?? 'Scholarship',
      description: input.description ?? existing?.description ?? '',
      benefits: input.benefits ?? existing?.benefits ?? [],
      educationLevels: input.educationLevels ?? existing?.educationLevels ?? [],
      degrees: input.degrees ?? existing?.degrees ?? [],
      branches: input.branches ?? existing?.branches ?? [],
      years: input.years ?? existing?.years ?? [],
      gender: input.gender ?? existing?.gender ?? 'All',
      minimumPercentage: input.minimumPercentage !== undefined ? input.minimumPercentage : existing?.minimumPercentage ?? null,
      minimumCgpa: input.minimumCgpa !== undefined ? input.minimumCgpa : existing?.minimumCgpa ?? null,
      incomeLimit: input.incomeLimit !== undefined ? input.incomeLimit : existing?.incomeLimit ?? null,
      states: input.states ?? existing?.states ?? ['All India'],
      locationType: input.locationType ?? existing?.locationType ?? 'India',
      ageMin: input.ageMin !== undefined ? input.ageMin : existing?.ageMin ?? null,
      ageMax: input.ageMax !== undefined ? input.ageMax : existing?.ageMax ?? null,
      categories: input.categories ?? existing?.categories ?? ['All'],
      specialConditions: input.specialConditions ?? existing?.specialConditions ?? [],
      interests: input.interests ?? existing?.interests ?? [],
      startDate: input.startDate ?? existing?.startDate ?? today,
      deadline: input.deadline ?? existing?.deadline ?? today,
      officialInfoUrl: input.officialInfoUrl ?? existing?.officialInfoUrl ?? '',
      officialApplicationUrl: input.officialApplicationUrl ?? existing?.officialApplicationUrl ?? '',
      sourceUrl: input.sourceUrl ?? existing?.sourceUrl ?? input.officialInfoUrl ?? '',
      sourceType: input.sourceType ?? existing?.sourceType ?? 'Official Institution',
      verificationStatus: input.verificationStatus ?? existing?.verificationStatus ?? 'PENDING_VERIFICATION',
      lastVerified:
        input.verificationStatus === 'VERIFIED_OFFICIAL' || input.verificationStatus === 'VERIFIED_ORGANIZATION'
          ? input.lastVerified || today
          : input.lastVerified ?? existing?.lastVerified ?? '',
      lastUpdated: today,
      status: input.status ?? existing?.status ?? 'active',
      isDemoData: input.isDemoData !== undefined ? input.isDemoData : existing?.isDemoData ?? false,
      viewCount: existing?.viewCount ?? 0,
      saveCount: existing?.saveCount ?? 0,
      documents: input.documents ?? existing?.documents ?? [],
      notes: input.notes ?? existing?.notes ?? '',
    };

    const vec = buildTermFrequencyVector(buildOpportunityEmbeddingText(merged));

    if (existing) {
      this.db
        .prepare(
          `UPDATE opportunities SET
            title=?, organization=?, type=?, description=?, benefits=?, education_levels=?, degrees=?, branches=?,
            years=?, gender=?, minimum_percentage=?, minimum_cgpa=?, income_limit=?, states=?, location_type=?,
            age_min=?, age_max=?, categories=?, special_conditions=?, interests=?, start_date=?, deadline=?,
            official_info_url=?, official_application_url=?, source_url=?, source_type=?, verification_status=?,
            last_verified=?, last_updated=?, status=?, is_demo_data=?, embedding_json=?, notes=?, updated_at=?
          WHERE id=?`
        )
        .run(
          merged.title,
          merged.organization,
          merged.type,
          merged.description,
          JSON.stringify(merged.benefits),
          JSON.stringify(merged.educationLevels),
          JSON.stringify(merged.degrees),
          JSON.stringify(merged.branches),
          JSON.stringify(merged.years),
          merged.gender,
          merged.minimumPercentage,
          merged.minimumCgpa,
          merged.incomeLimit,
          JSON.stringify(merged.states),
          merged.locationType,
          merged.ageMin,
          merged.ageMax,
          JSON.stringify(merged.categories),
          JSON.stringify(merged.specialConditions),
          JSON.stringify(merged.interests),
          merged.startDate,
          merged.deadline,
          merged.officialInfoUrl,
          merged.officialApplicationUrl,
          merged.sourceUrl,
          merged.sourceType,
          merged.verificationStatus,
          merged.lastVerified,
          merged.lastUpdated,
          merged.status,
          merged.isDemoData ? 1 : 0,
          JSON.stringify(vec),
          merged.notes ?? '',
          now,
          id
        );
      this.db.prepare('DELETE FROM opportunity_documents WHERE opportunity_id = ?').run(id);
    } else {
      this.db
        .prepare(
          `INSERT INTO opportunities (
            id, title, organization, type, description, benefits, education_levels, degrees, branches, years,
            gender, minimum_percentage, minimum_cgpa, income_limit, states, location_type, age_min, age_max,
            categories, special_conditions, interests, start_date, deadline, official_info_url,
            official_application_url, source_url, source_type, verification_status, last_verified, last_updated,
            status, is_demo_data, view_count, save_count, embedding_json, notes, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, ?, ?, ?, ?)`
        )
        .run(
          id,
          merged.title,
          merged.organization,
          merged.type,
          merged.description,
          JSON.stringify(merged.benefits),
          JSON.stringify(merged.educationLevels),
          JSON.stringify(merged.degrees),
          JSON.stringify(merged.branches),
          JSON.stringify(merged.years),
          merged.gender,
          merged.minimumPercentage,
          merged.minimumCgpa,
          merged.incomeLimit,
          JSON.stringify(merged.states),
          merged.locationType,
          merged.ageMin,
          merged.ageMax,
          JSON.stringify(merged.categories),
          JSON.stringify(merged.specialConditions),
          JSON.stringify(merged.interests),
          merged.startDate,
          merged.deadline,
          merged.officialInfoUrl,
          merged.officialApplicationUrl,
          merged.sourceUrl,
          merged.sourceType,
          merged.verificationStatus,
          merged.lastVerified,
          merged.lastUpdated,
          merged.status,
          merged.isDemoData ? 1 : 0,
          JSON.stringify(vec),
          merged.notes ?? '',
          now,
          now
        );
    }

    const insertDoc = this.db.prepare(
      'INSERT INTO opportunity_documents (opportunity_id, document_name, required, description) VALUES (?, ?, ?, ?)'
    );
    for (const d of merged.documents) {
      insertDoc.run(id, d.documentName, d.required ? 1 : 0, d.description ?? '');
    }

    this.db
      .prepare('INSERT INTO verification_logs (id, opportunity_id, admin_id, action, notes, timestamp) VALUES (?, ?, ?, ?, ?, ?)')
      .run(crypto.randomUUID(), id, adminId, actionLabel, merged.notes ?? '', now);

    this.embeddingCache.set(id, vec);
    this.runExpirySweep();
    return this.getOpportunityById(id)!;
  }

  public deleteOpportunity(id: string): boolean {
    const res = this.db.prepare('DELETE FROM opportunities WHERE id = ?').run(id);
    this.embeddingCache.delete(id);
    return Number(res.changes) > 0;
  }

  public getProfileByUserId(userId: string): StudentProfile | null {
    const row = this.db.prepare('SELECT * FROM student_profiles WHERE user_id = ?').get(userId) as
      | Record<string, unknown>
      | undefined;
    if (!row) return null;

    const raw: Omit<StudentProfile, 'completionPercentage' | 'completionTip'> = {
      id: String(row.id),
      userId: String(row.user_id),
      name: String(row.name),
      ageRange: String(row.age_range || ''),
      gender: String(row.gender || ''),
      state: String(row.state || ''),
      district: String(row.district || ''),
      city: String(row.city || ''),
      educationLevel: String(row.education_level || ''),
      degree: String(row.degree || ''),
      branch: String(row.branch || ''),
      year: String(row.year || ''),
      college: String(row.college || ''),
      studyMode: String(row.study_mode || 'Full-time'),
      graduationYear: String(row.graduation_year || ''),
      cgpa: row.cgpa === null ? null : Number(row.cgpa),
      percentage10: row.percentage_10 === null ? null : Number(row.percentage_10),
      percentage12: row.percentage_12 === null ? null : Number(row.percentage_12),
      achievements: String(row.achievements || ''),
      incomeRange: String(row.income_range || ''),
      category: String(row.category || ''),
      disability: String(row.disability || 'None'),
      singleGirlChild: Boolean(row.single_girl_child),
      firstGeneration: Boolean(row.first_generation),
      interests: JSON.parse(String(row.interests || '[]')),
      preferences: JSON.parse(String(row.preferences || '[]')),
      notificationsEnabled: Boolean(row.notifications_enabled),
      preferredLanguage: (String(row.preferred_language || 'en') as StudentProfile['preferredLanguage']),
      updatedAt: String(row.updated_at),
    };

    const comp = calculateProfileCompletion(raw);
    return {
      ...raw,
      completionPercentage: comp.percentage,
      completionTip: comp.tip,
    };
  }

  public upsertProfile(userId: string, data: Partial<StudentProfile>): StudentProfile {
    const existing = this.getProfileByUserId(userId);
    const now = new Date().toISOString();
    const id = existing?.id ?? crypto.randomUUID();

    if (existing) {
      this.db
        .prepare(
          `UPDATE student_profiles SET
            name=?, age_range=?, gender=?, state=?, district=?, city=?, education_level=?, degree=?, branch=?,
            year=?, college=?, study_mode=?, graduation_year=?, cgpa=?, percentage_10=?, percentage_12=?,
            achievements=?, income_range=?, category=?, disability=?, single_girl_child=?, first_generation=?,
            interests=?, preferences=?, notifications_enabled=?, preferred_language=?, updated_at=?
          WHERE user_id=?`
        )
        .run(
          data.name ?? existing.name,
          data.ageRange ?? existing.ageRange,
          data.gender ?? existing.gender,
          data.state ?? existing.state,
          data.district ?? existing.district,
          data.city ?? existing.city,
          data.educationLevel ?? existing.educationLevel,
          data.degree ?? existing.degree,
          data.branch ?? existing.branch,
          data.year ?? existing.year,
          data.college ?? existing.college,
          data.studyMode ?? existing.studyMode,
          data.graduationYear ?? existing.graduationYear,
          data.cgpa !== undefined ? data.cgpa : existing.cgpa,
          data.percentage10 !== undefined ? data.percentage10 : existing.percentage10,
          data.percentage12 !== undefined ? data.percentage12 : existing.percentage12,
          data.achievements ?? existing.achievements,
          data.incomeRange ?? existing.incomeRange,
          data.category ?? existing.category,
          data.disability ?? existing.disability,
          data.singleGirlChild !== undefined ? (data.singleGirlChild ? 1 : 0) : existing.singleGirlChild ? 1 : 0,
          data.firstGeneration !== undefined ? (data.firstGeneration ? 1 : 0) : existing.firstGeneration ? 1 : 0,
          JSON.stringify(data.interests ?? existing.interests),
          JSON.stringify(data.preferences ?? existing.preferences),
          data.notificationsEnabled !== undefined
            ? data.notificationsEnabled
              ? 1
              : 0
            : existing.notificationsEnabled
            ? 1
            : 0,
          data.preferredLanguage ?? existing.preferredLanguage,
          now,
          userId
        );
    } else {
      this.db
        .prepare(
          `INSERT INTO student_profiles (
            id, user_id, name, age_range, gender, state, district, city, education_level, degree, branch,
            year, college, study_mode, graduation_year, cgpa, percentage_10, percentage_12, achievements,
            income_range, category, disability, single_girl_child, first_generation, interests, preferences,
            notifications_enabled, preferred_language, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .run(
          id,
          userId,
          data.name ?? 'Student',
          data.ageRange ?? '',
          data.gender ?? '',
          data.state ?? '',
          data.district ?? '',
          data.city ?? '',
          data.educationLevel ?? '',
          data.degree ?? '',
          data.branch ?? '',
          data.year ?? '',
          data.college ?? '',
          data.studyMode ?? 'Full-time',
          data.graduationYear ?? '',
          data.cgpa ?? null,
          data.percentage10 ?? null,
          data.percentage12 ?? null,
          data.achievements ?? '',
          data.incomeRange ?? '',
          data.category ?? '',
          data.disability ?? 'None',
          data.singleGirlChild ? 1 : 0,
          data.firstGeneration ? 1 : 0,
          JSON.stringify(data.interests ?? []),
          JSON.stringify(data.preferences ?? []),
          data.notificationsEnabled !== undefined ? (data.notificationsEnabled ? 1 : 0) : 1,
          data.preferredLanguage ?? 'en',
          now,
          now
        );
    }
    return this.getProfileByUserId(userId)!;
  }

  public getSavedIds(userId: string): Set<string> {
    const rows = this.db
      .prepare('SELECT opportunity_id FROM saved_opportunities WHERE user_id = ?')
      .all(userId) as Array<{ opportunity_id: string }>;
    return new Set(rows.map((r) => r.opportunity_id));
  }

  public saveOpportunity(userId: string, opportunityId: string): void {
    const now = new Date().toISOString();
    const res = this.db
      .prepare('INSERT OR IGNORE INTO saved_opportunities (id, user_id, opportunity_id, created_at) VALUES (?, ?, ?, ?)')
      .run(crypto.randomUUID(), userId, opportunityId, now);
    if (Number(res.changes) > 0) {
      this.db.prepare('UPDATE opportunities SET save_count = save_count + 1 WHERE id = ?').run(opportunityId);
    }
  }

  public unsaveOpportunity(userId: string, opportunityId: string): void {
    const res = this.db
      .prepare('DELETE FROM saved_opportunities WHERE user_id = ? AND opportunity_id = ?')
      .run(userId, opportunityId);
    if (Number(res.changes) > 0) {
      this.db
        .prepare('UPDATE opportunities SET save_count = MAX(0, save_count - 1) WHERE id = ?')
        .run(opportunityId);
    }
  }

  public getApplications(userId: string): ApplicationTrackItem[] {
    const rows = this.db
      .prepare('SELECT * FROM application_tracking WHERE user_id = ? ORDER BY updated_at DESC')
      .all(userId) as Array<Record<string, unknown>>;
    return rows.map((r) => ({
      id: String(r.id),
      userId: String(r.user_id),
      opportunityId: String(r.opportunity_id),
      status: String(r.status) as ApplicationStatus,
      notes: String(r.notes || ''),
      checklistState: JSON.parse(String(r.checklist_state || '{}')),
      updatedAt: String(r.updated_at),
      opportunity: this.getOpportunityById(String(r.opportunity_id)) ?? undefined,
    }));
  }

  public upsertApplication(
    userId: string,
    opportunityId: string,
    status: ApplicationStatus,
    notes: string,
    checklistState: Record<string, boolean>
  ): ApplicationTrackItem {
    const now = new Date().toISOString();
    const existing = this.db
      .prepare('SELECT id FROM application_tracking WHERE user_id = ? AND opportunity_id = ?')
      .get(userId, opportunityId) as { id: string } | undefined;
    if (existing) {
      this.db
        .prepare('UPDATE application_tracking SET status = ?, notes = ?, checklist_state = ?, updated_at = ? WHERE id = ?')
        .run(status, notes, JSON.stringify(checklistState), now, existing.id);
    } else {
      this.db
        .prepare(
          'INSERT INTO application_tracking (id, user_id, opportunity_id, status, notes, checklist_state, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
        )
        .run(crypto.randomUUID(), userId, opportunityId, status, notes, JSON.stringify(checklistState), now);
    }
    const items = this.getApplications(userId);
    return items.find((i) => i.opportunityId === opportunityId)!;
  }

  public createReminder(userId: string, opportunityId: string, daysBefore: number): ReminderItem {
    const opp = this.getOpportunityById(opportunityId);
    if (!opp) throw new Error('Opportunity not found');
    const deadlineMs = Date.parse(`${opp.deadline}T00:00:00Z`);
    const remDate = new Date(deadlineMs - daysBefore * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const id = crypto.randomUUID();
    this.db
      .prepare(
        'INSERT INTO reminders (id, user_id, opportunity_id, days_before, reminder_date, notification_type, status) VALUES (?, ?, ?, ?, ?, ?, ?)'
      )
      .run(id, userId, opportunityId, daysBefore, remDate, 'in_app', 'scheduled');

    // Also create immediate confirmation notification if notifications enabled
    const profile = this.getProfileByUserId(userId);
    if (!profile || profile.notificationsEnabled) {
      this.db
        .prepare(
          'INSERT INTO notifications (id, user_id, title, message, opportunity_id, read, created_at) VALUES (?, ?, ?, ?, ?, 0, ?)'
        )
        .run(
          crypto.randomUUID(),
          userId,
          `Reminder scheduled: ${opp.title}`,
          `You will be reminded ${daysBefore} day${daysBefore === 1 ? '' : 's'} before the ${opp.deadline} deadline.`,
          opportunityId,
          new Date().toISOString()
        );
    }

    return {
      id,
      userId,
      opportunityId,
      daysBefore,
      reminderDate: remDate,
      notificationType: 'in_app',
      status: 'scheduled',
      opportunityTitle: opp.title,
      deadline: opp.deadline,
    };
  }

  public getReminders(userId: string): ReminderItem[] {
    const rows = this.db
      .prepare(
        `SELECT r.*, o.title as opportunity_title, o.deadline as opp_deadline
         FROM reminders r
         JOIN opportunities o ON r.opportunity_id = o.id
         WHERE r.user_id = ?
         ORDER BY r.reminder_date ASC`
      )
      .all(userId) as Array<Record<string, unknown>>;
    return rows.map((r) => ({
      id: String(r.id),
      userId: String(r.user_id),
      opportunityId: String(r.opportunity_id),
      daysBefore: Number(r.days_before),
      reminderDate: String(r.reminder_date),
      notificationType: String(r.notification_type) as 'in_app' | 'email',
      status: String(r.status) as ReminderItem['status'],
      opportunityTitle: String(r.opportunity_title),
      deadline: String(r.opp_deadline),
    }));
  }

  public getNotifications(userId: string): NotificationItem[] {
    // Dynamically surface due reminders into notifications if user has notifications enabled
    const profile = this.getProfileByUserId(userId);
    if (!profile || profile.notificationsEnabled) {
      const today = new Date().toISOString().slice(0, 10);
      const due = this.db
        .prepare(
          `SELECT r.*, o.title as opp_title, o.deadline as opp_deadline
           FROM reminders r
           JOIN opportunities o ON r.opportunity_id = o.id
           WHERE r.user_id = ? AND r.status = 'scheduled' AND r.reminder_date <= ?`
        )
        .all(userId, today) as Array<Record<string, unknown>>;
      for (const d of due) {
        this.db.prepare("UPDATE reminders SET status = 'triggered' WHERE id = ?").run(String(d.id));
        this.db
          .prepare(
            'INSERT INTO notifications (id, user_id, title, message, opportunity_id, read, created_at) VALUES (?, ?, ?, ?, ?, 0, ?)'
          )
          .run(
            crypto.randomUUID(),
            userId,
            `Deadline reminder: ${String(d.opp_title)}`,
            `Scheduled reminder: application closes on ${String(d.opp_deadline)}. Verify final details on the official site.`,
            String(d.opportunity_id),
            new Date().toISOString()
          );
      }
    }

    const rows = this.db
      .prepare('SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 30')
      .all(userId) as Array<Record<string, unknown>>;
    return rows.map((r) => ({
      id: String(r.id),
      userId: String(r.user_id),
      title: String(r.title),
      message: String(r.message),
      opportunityId: r.opportunity_id ? String(r.opportunity_id) : undefined,
      read: Boolean(r.read),
      createdAt: String(r.created_at),
    }));
  }

  public markNotificationRead(userId: string, notifId: string): void {
    this.db.prepare('UPDATE notifications SET read = 1 WHERE id = ? AND user_id = ?').run(notifId, userId);
  }

  public addFeedback(userId: string, opportunityId: string, useful: boolean, reason: string): void {
    this.db
      .prepare(
        'INSERT INTO recommendation_feedback (id, user_id, opportunity_id, useful, reason, created_at) VALUES (?, ?, ?, ?, ?, ?)'
      )
      .run(crypto.randomUUID(), userId, opportunityId, useful ? 1 : 0, reason, new Date().toISOString());
  }

  public clearPersonalization(userId: string): void {
    this.db.prepare('DELETE FROM recommendation_feedback WHERE user_id = ?').run(userId);
  }

  public getVerificationLogs(): VerificationLog[] {
    const rows = this.db
      .prepare(
        `SELECT v.*, o.title as opp_title
         FROM verification_logs v
         LEFT JOIN opportunities o ON v.opportunity_id = o.id
         ORDER BY v.timestamp DESC LIMIT 50`
      )
      .all() as Array<Record<string, unknown>>;
    return rows.map((r) => ({
      id: String(r.id),
      opportunityId: String(r.opportunity_id),
      opportunityTitle: r.opp_title ? String(r.opp_title) : undefined,
      adminId: String(r.admin_id),
      action: String(r.action),
      notes: String(r.notes || ''),
      timestamp: String(r.timestamp),
    }));
  }

  public getAdminAnalytics(): AdminAnalytics {
    const usersCount = (this.db.prepare("SELECT COUNT(*) as cnt FROM users WHERE role = 'student'").get() as { cnt: number }).cnt;
    const activeProfiles = (this.db.prepare('SELECT COUNT(*) as cnt FROM student_profiles').get() as { cnt: number }).cnt;
    const opps = this.getAllOpportunities();

    const categoryMap = new Map<string, number>();
    let activeOpportunities = 0;
    let closingSoonCount = 0;
    let expiredOpportunities = 0;
    let pendingVerificationCount = 0;
    let needsUpdateCount = 0;

    for (const o of opps) {
      categoryMap.set(o.type, (categoryMap.get(o.type) ?? 0) + 1);
      if (o.status === 'expired' || o.verificationStatus === 'EXPIRED') expiredOpportunities++;
      else if (o.status === 'closing_soon') {
        closingSoonCount++;
        activeOpportunities++;
      } else if (o.verificationStatus === 'PENDING_VERIFICATION') {
        pendingVerificationCount++;
      } else if (o.verificationStatus === 'NEEDS_UPDATE' || o.status === 'needs_update') {
        needsUpdateCount++;
      } else {
        activeOpportunities++;
      }
    }

    const profiles = this.db.prepare('SELECT branch, interests FROM student_profiles').all() as Array<{
      branch: string;
      interests: string;
    }>;
    const branchCounts = new Map<string, number>();
    const interestCounts = new Map<string, number>();
    for (const p of profiles) {
      if (p.branch) branchCounts.set(p.branch, (branchCounts.get(p.branch) ?? 0) + 1);
      try {
        const ints = JSON.parse(p.interests || '[]') as string[];
        for (const i of ints) {
          interestCounts.set(i, (interestCounts.get(i) ?? 0) + 1);
        }
      } catch {
        // ignore malformed
      }
    }

    return {
      totalUsers: usersCount,
      activeUsers: activeProfiles,
      totalOpportunities: opps.length,
      activeOpportunities,
      closingSoonCount,
      expiredOpportunities,
      pendingVerificationCount,
      needsUpdateCount,
      categoryCounts: Array.from(categoryMap.entries()).map(([category, count]) => ({ category, count })),
      topSaved: [...opps]
        .sort((a, b) => b.saveCount - a.saveCount)
        .slice(0, 5)
        .map((o) => ({ id: o.id, title: o.title, organization: o.organization, saveCount: o.saveCount })),
      topViewed: [...opps]
        .sort((a, b) => b.viewCount - a.viewCount)
        .slice(0, 5)
        .map((o) => ({ id: o.id, title: o.title, organization: o.organization, viewCount: o.viewCount })),
      popularBranches: Array.from(branchCounts.entries())
        .map(([branch, count]) => ({ branch, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 6),
      popularInterests: Array.from(interestCounts.entries())
        .map(([interest, count]) => ({ interest, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 8),
    };
  }
}

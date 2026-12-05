-- SheScholar PostgreSQL + pgvector Production Schema
-- Designed for Supabase PostgreSQL / Cloud SQL deployment (Section 30 & 48)

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "vector";

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS student_profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  age_range TEXT,
  gender TEXT,
  state TEXT,
  district TEXT,
  city TEXT,
  education_level TEXT,
  degree TEXT,
  branch TEXT,
  year TEXT,
  college TEXT,
  study_mode TEXT,
  graduation_year TEXT,
  cgpa NUMERIC(4,2),
  percentage_10 NUMERIC(5,2),
  percentage_12 NUMERIC(5,2),
  achievements TEXT,
  income_range TEXT,
  category TEXT,
  disability TEXT,
  single_girl_child BOOLEAN DEFAULT FALSE,
  first_generation BOOLEAN DEFAULT FALSE,
  interests TEXT[] DEFAULT '{}',
  preferences TEXT[] DEFAULT '{}',
  notifications_enabled BOOLEAN DEFAULT TRUE,
  preferred_language TEXT DEFAULT 'en',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS opportunities (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  organization TEXT NOT NULL,
  type TEXT NOT NULL,
  description TEXT NOT NULL,
  benefits JSONB NOT NULL DEFAULT '[]'::jsonb,
  education_levels TEXT[] DEFAULT '{}',
  degrees TEXT[] DEFAULT '{}',
  branches TEXT[] DEFAULT '{}',
  years TEXT[] DEFAULT '{}',
  gender TEXT DEFAULT 'All',
  minimum_percentage NUMERIC(5,2),
  minimum_cgpa NUMERIC(4,2),
  income_limit BIGINT,
  states TEXT[] DEFAULT '{"All India"}',
  location_type TEXT DEFAULT 'India',
  age_min INTEGER,
  age_max INTEGER,
  categories TEXT[] DEFAULT '{"All"}',
  special_conditions TEXT[] DEFAULT '{}',
  start_date DATE,
  deadline DATE NOT NULL,
  official_info_url TEXT NOT NULL,
  official_application_url TEXT NOT NULL,
  source_url TEXT NOT NULL,
  source_type TEXT NOT NULL,
  verification_status TEXT NOT NULL DEFAULT 'PENDING_VERIFICATION',
  last_verified TIMESTAMPTZ,
  last_updated TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  status TEXT NOT NULL DEFAULT 'active',
  is_demo_data BOOLEAN NOT NULL DEFAULT TRUE,
  embedding vector(384),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS opportunity_documents (
  id SERIAL PRIMARY KEY,
  opportunity_id UUID NOT NULL REFERENCES opportunities(id) ON DELETE CASCADE,
  document_name TEXT NOT NULL,
  required BOOLEAN NOT NULL DEFAULT TRUE,
  description TEXT
);

CREATE TABLE IF NOT EXISTS opportunity_interests (
  id SERIAL PRIMARY KEY,
  opportunity_id UUID NOT NULL REFERENCES opportunities(id) ON DELETE CASCADE,
  interest TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS saved_opportunities (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  opportunity_id UUID NOT NULL REFERENCES opportunities(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, opportunity_id)
);

CREATE TABLE IF NOT EXISTS application_tracking (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  opportunity_id UUID NOT NULL REFERENCES opportunities(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'Saved',
  notes TEXT DEFAULT '',
  checklist_state JSONB DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, opportunity_id)
);

CREATE TABLE IF NOT EXISTS reminders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  opportunity_id UUID NOT NULL REFERENCES opportunities(id) ON DELETE CASCADE,
  days_before INTEGER NOT NULL,
  reminder_date DATE NOT NULL,
  notification_type TEXT NOT NULL DEFAULT 'in_app',
  status TEXT NOT NULL DEFAULT 'scheduled'
);

CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  opportunity_id UUID REFERENCES opportunities(id) ON DELETE SET NULL,
  read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS admin_users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'reviewer'
);

CREATE TABLE IF NOT EXISTS verification_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  opportunity_id UUID NOT NULL REFERENCES opportunities(id) ON DELETE CASCADE,
  admin_id UUID NOT NULL REFERENCES users(id),
  action TEXT NOT NULL,
  notes TEXT,
  timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_opportunities_status_deadline ON opportunities(status, deadline);
CREATE INDEX IF NOT EXISTS idx_opportunities_verification ON opportunities(verification_status);
CREATE INDEX IF NOT EXISTS idx_opportunities_embedding ON opportunities USING ivfflat (embedding vector_cosine_ops) WITH (lists = 50);

-- Row Level Security (Supabase)
ALTER TABLE student_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE saved_opportunities ENABLE ROW LEVEL SECURITY;
ALTER TABLE application_tracking ENABLE ROW LEVEL SECURITY;
ALTER TABLE reminders ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Students manage own profile" ON student_profiles
  FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Students manage own saved" ON saved_opportunities
  FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Students manage own applications" ON application_tracking
  FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Students manage own reminders" ON reminders
  FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Students read own notifications" ON notifications
  FOR ALL USING (auth.uid() = user_id);

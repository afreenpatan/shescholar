import { useState } from 'react';
import { ShieldCheck, Sparkles } from 'lucide-react';
import type { StudentProfile, UserAccount } from '../types/sheScholar';
import { api, setAuthToken } from '../services/api';

interface AuthPageProps {
  onSuccess: (user: UserAccount, profile: StudentProfile | null, goToOnboarding: boolean) => void;
}

export function AuthPage({ onSuccess }: AuthPageProps) {
  const [mode, setMode] = useState<'login' | 'register'>('register');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'register') {
        const res = await api.register(email, password, name);
        setAuthToken(res.token);
        onSuccess(res.user, res.profile, true);
      } else {
        const res = await api.login(email, password);
        setAuthToken(res.token);
        onSuccess(res.user, res.profile, !res.profile || res.profile.completionPercentage < 40);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  async function handleDemoStudent() {
    setError('');
    setLoading(true);
    try {
      const demoEmail = `ananya.demo.${Date.now().toString(36)}@student.example.in`;
      const res = await api.register(demoEmail, 'SheScholarDemo123', 'Ananya Reddy');
      setAuthToken(res.token);
      const saved = await api.saveProfile({
        name: 'Ananya Reddy',
        ageRange: '18-21',
        gender: 'Female',
        state: 'Andhra Pradesh',
        district: 'Guntur',
        city: 'Vijayawada',
        educationLevel: 'Undergraduate',
        degree: 'B.Tech',
        branch: 'Artificial Intelligence & Machine Learning',
        year: '3rd Year',
        college: 'Demo Institute of Engineering & Technology',
        studyMode: 'Full-time',
        graduationYear: '2028',
        cgpa: 8.4,
        percentage10: 93,
        percentage12: 91,
        achievements: 'Python ML project lead, campus coding club mentor',
        incomeRange: '2.5 - 5 Lakhs',
        category: 'General',
        disability: 'None',
        singleGirlChild: false,
        firstGeneration: true,
        interests: ['Artificial Intelligence', 'Machine Learning', 'Data Science', 'Research'],
        preferences: ['Scholarships', 'Fellowships', 'Internships', 'Women in Tech'],
      });
      onSuccess(res.user, saved.profile, false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start demo profile.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-12 pb-24 sm:px-6">
      <div className="rounded-2xl border border-[#E6E2EE] bg-white p-6 sm:p-8">
        <div className="flex rounded-lg bg-[#FAF9FC] p-1 border border-[#E6E2EE]">
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError('');
            }}
            className={`flex-1 rounded-md py-2 text-sm font-medium transition-settle ${
              mode === 'register' ? 'bg-white text-[#181424] shadow-xs' : 'text-[#524C63]'
            }`}
          >
            Create Account
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`flex-1 rounded-md py-2 text-sm font-medium transition-settle ${
              mode === 'login' ? 'bg-white text-[#181424] shadow-xs' : 'text-[#524C63]'
            }`}
          >
            Sign In
          </button>
        </div>

        <h1 className="mt-6 font-display text-2xl font-bold text-[#181424]">
          {mode === 'register' ? 'Join SheScholar' : 'Welcome back'}
        </h1>
        <p className="mt-1 text-sm text-[#524C63]">
          {mode === 'register'
            ? 'Create a student account to save opportunities, track applications, and get personalized matches.'
            : 'Sign in to access your personalized opportunity dashboard.'}
        </p>

        {error && (
          <div className="mt-4 rounded-lg border border-[#B91C1C]/30 bg-[#FDF2F4] px-3.5 py-2.5 text-sm text-[#B91C1C]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {mode === 'register' && (
            <div>
              <label htmlFor="auth-name" className="block text-sm font-medium text-[#181424]">
                Full Name
              </label>
              <input
                id="auth-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Ananya Reddy"
                className="mt-1 w-full rounded-lg border border-[#E6E2EE] bg-white px-3.5 py-2.5 text-sm text-[#181424] focus:border-[#4A1D6B] focus:outline-none"
              />
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className="block text-sm font-medium text-[#181424]">
              Email Address
            </label>
            <input
              id="auth-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@college.edu.in"
              className="mt-1 w-full rounded-lg border border-[#E6E2EE] bg-white px-3.5 py-2.5 text-sm text-[#181424] focus:border-[#4A1D6B] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="auth-password" className="block text-sm font-medium text-[#181424]">
              Password
            </label>
            <input
              id="auth-password"
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
              className="mt-1 w-full rounded-lg border border-[#E6E2EE] bg-white px-3.5 py-2.5 text-sm text-[#181424] focus:border-[#4A1D6B] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[#4A1D6B] py-2.5 text-sm font-semibold text-white transition-settle hover:bg-[#381453] disabled:opacity-60"
          >
            {loading ? 'Please wait...' : mode === 'register' ? 'Continue to Profile Setup' : 'Sign In'}
          </button>
        </form>

        <div className="my-6 flex items-center gap-3">
          <div className="h-px flex-1 bg-[#E6E2EE]" />
          <span className="text-xs text-[#524C63]">Quick Demo Walkthrough</span>
          <div className="h-px flex-1 bg-[#E6E2EE]" />
        </div>

        <button
          type="button"
          onClick={handleDemoStudent}
          disabled={loading}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[#4A1D6B]/30 bg-[#FAF8FD] px-4 py-2.5 text-sm font-medium text-[#4A1D6B] transition-settle hover:bg-[#F3EEF9] disabled:opacity-60"
        >
          <Sparkles className="h-4 w-4" />
          <span>Launch Demo Profile (B.Tech AI &amp; ML, 3rd Year, AP)</span>
        </button>

        <div className="mt-5 flex items-start gap-2 rounded-lg bg-[#FAF9FC] p-3 text-xs text-[#524C63]">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]" />
          <span>
            SheScholar will never ask for your Aadhaar number, OTP, bank password, or UPI PIN.
          </span>
        </div>
      </div>
    </div>
  );
}

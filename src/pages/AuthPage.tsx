import { useState } from 'react';
import { CheckCircle2, ShieldCheck, Sparkles } from 'lucide-react';
import type { StudentProfile, UserAccount } from '../types/sheScholar';
import { api, setAuthToken } from '../services/api';
import { IllustrationFrame } from '../components/IllustrationFrame';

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
    <div className="auth-diagonal-surface min-h-[calc(100vh-4rem)] px-4 py-12 pb-24 sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-5xl items-stretch gap-8 lg:grid-cols-12">
        {/* Left Companion Editorial Visual Panel */}
        <div className="flex flex-col justify-between border border-[#D8CFE6] bg-[#FFFDF9] p-6 shadow-[16px_16px_0px_rgba(24,20,36,0.16)] sm:p-8 lg:col-span-6">
          <div>
            <p className="text-xs font-semibold text-[#4A1D6B]">Student Portal</p>
            <h2 className="headline-balance font-editorial mt-2 text-3xl font-normal leading-[1.08] text-[#181424]">
              One profile for every <em className="not-italic text-[#C84B61]">verified</em> opportunity.
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#524C63]">
              Set up your academic profile once to unlock explainable scholarship, fellowship, and internship matches tailored for you.
            </p>
          </div>

          <IllustrationFrame
            src="/src/assets/images/girls_collaborative_stem_1796535965685.jpg"
            alt="Two young Indian female university students collaborating with a laptop and diagram arcs"
            fallbackTitle="Discover Verified Opportunities"
            className="my-6 aspect-[4/3] w-full border border-[#E5DEEE]"
          />

          <div className="space-y-2 border-t border-[#E5DEEE] pt-4 text-xs text-[#524C63]">
            {[
              'Deterministic eligibility checks with transparent reasons',
              'Document checklists and deadline reminders in one tracker',
              'Direct links to official portals — zero sensitive IDs collected',
            ].map((point) => (
              <div key={point} className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#15803D]" />
                <span>{point}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right Editorial Auth Card */}
        <div className="flex flex-col justify-center border border-[#D8CFE6] bg-[#FFFDF9] p-6 shadow-[16px_16px_0px_rgba(24,20,36,0.18)] sm:p-9 lg:col-span-6">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
              }}
              className={`flex-1 border py-2.5 text-xs font-bold transition-settle ${
                mode === 'register'
                  ? 'border-[#4A1D6B] bg-[#4A1D6B] text-white'
                  : 'border-[#D8CFE6] bg-white text-[#4A1D6B] hover:bg-[#F4EFF9]'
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
              className={`flex-1 border py-2.5 text-xs font-bold transition-settle ${
                mode === 'login'
                  ? 'border-[#4A1D6B] bg-[#4A1D6B] text-white'
                  : 'border-[#D8CFE6] bg-white text-[#4A1D6B] hover:bg-[#F4EFF9]'
              }`}
            >
              Sign In
            </button>
          </div>

          <h1 className="font-editorial mt-7 text-3xl font-normal text-[#181424]">
            {mode === 'register' ? 'Join SheScholar' : 'Welcome back'}
          </h1>
          <p className="mt-1.5 text-sm text-[#524C63]">
            {mode === 'register'
              ? 'Create a student account to save opportunities, track applications, and get personalized matches.'
              : 'Sign in to access your personalized opportunity dashboard.'}
          </p>

          {error && (
            <div className="mt-4 border border-[#C84B61]/40 bg-[#FDF2F4] px-3.5 py-2.5 text-sm text-[#B91C1C]">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {mode === 'register' && (
              <div>
                <label htmlFor="auth-name" className="block text-xs font-semibold text-[#381453]">
                  Full Name
                </label>
                <input
                  id="auth-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Ananya Reddy"
                  className="mt-1.5 w-full border border-[#D8CFE6] bg-white px-3.5 py-2.5 text-sm text-[#181424] focus:border-[#4A1D6B] focus:outline-none"
                />
              </div>
            )}

            <div>
              <label htmlFor="auth-email" className="block text-xs font-semibold text-[#381453]">
                Email Address
              </label>
              <input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@college.edu.in"
                className="mt-1.5 w-full border border-[#D8CFE6] bg-white px-3.5 py-2.5 text-sm text-[#181424] focus:border-[#4A1D6B] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="auth-password" className="block text-xs font-semibold text-[#381453]">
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
                className="mt-1.5 w-full border border-[#D8CFE6] bg-white px-3.5 py-2.5 text-sm text-[#181424] focus:border-[#4A1D6B] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#4A1D6B] py-3 text-sm font-semibold text-white transition-settle hover:bg-[#381453] disabled:opacity-60"
            >
              {loading ? 'Please wait...' : mode === 'register' ? 'Continue to Profile Setup' : 'Sign In'}
            </button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-[#E5DEEE]" />
            <span className="text-[11px] text-[#524C63]">Quick Demo Walkthrough</span>
            <div className="h-px flex-1 bg-[#E5DEEE]" />
          </div>

          <button
            type="button"
            onClick={handleDemoStudent}
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 border border-[#4A1D6B] bg-white px-4 py-2.5 text-sm font-semibold text-[#4A1D6B] transition-settle hover:bg-[#F4EFF9] disabled:opacity-60"
          >
            <Sparkles className="h-4 w-4" />
            <span>Launch Demo Profile (B.Tech AI &amp; ML, 3rd Year, AP)</span>
          </button>

          <div className="mt-5 flex items-start gap-2 bg-[#F4EFF9] p-3 text-xs text-[#524C63]">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]" />
            <span>
              SheScholar will never ask for your Aadhaar number, OTP, bank password, or UPI PIN.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

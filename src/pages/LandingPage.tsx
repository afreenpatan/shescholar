import {
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  Check,
  Code2,
  FlaskConical,
  GraduationCap,
  ShieldCheck,
  Trophy,
} from 'lucide-react';
import type { LanguageCode } from '../types/sheScholar';
import { translate } from '../lib/i18n';
import type { AppRoute } from '../components/Navbar';

interface LandingPageProps {
  language: LanguageCode;
  onNavigate: (route: AppRoute) => void;
  onExploreCategory: (type: string) => void;
}

const CATEGORIES = [
  { label: 'Scholarships', type: 'Scholarship', desc: 'Merit, means, and women-in-STEM tuition awards', Icon: GraduationCap },
  { label: 'Internships', type: 'Internship', desc: 'Applied engineering, AI, and research placements', Icon: Briefcase },
  { label: 'Fellowships', type: 'Fellowship', desc: 'Summer research labs & leadership cohorts', Icon: FlaskConical },
  { label: 'Competitions', type: 'Competition', desc: 'Hackathons, coding cups, and design challenges', Icon: Trophy },
  { label: 'Women in Tech', type: 'Women in Tech', desc: 'Mentorship, cloud labs, and technical cohorts', Icon: Code2 },
  { label: 'Training', type: 'Certification', desc: 'NPTEL/SWAYAM certifications & skill grants', Icon: BookOpen },
];

export function LandingPage({ language, onNavigate, onExploreCategory }: LandingPageProps) {
  return (
    <div className="pb-16 md:pb-8">
      {/* Hero Section */}
      <section className="mx-auto max-w-7xl px-4 pt-12 pb-16 sm:px-6 lg:px-8 lg:pt-16">
        <div className="grid items-stretch gap-10 lg:grid-cols-12">
          <div className="flex flex-col justify-center lg:col-span-6">
            <p className="text-sm font-medium text-[#4A1D6B]">
              Scholarships, opportunities, and pathways — personalized for every student.
            </p>
            <h1 className="headline-balance mt-3 font-display text-4xl font-bold tracking-tight text-[#181424] sm:text-5xl">
              {translate(language, 'hero.title')}
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#524C63]">
              {translate(language, 'hero.subtitle')}
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => onNavigate('auth')}
                className="inline-flex items-center gap-2 rounded-lg bg-[#4A1D6B] px-5 py-3 text-sm font-semibold text-white transition-settle hover:bg-[#381453] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#4A1D6B]"
              >
                <span>{translate(language, 'hero.primaryCta')}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('opportunities')}
                className="inline-flex items-center gap-2 rounded-lg border border-[#E6E2EE] bg-white px-5 py-3 text-sm font-semibold text-[#181424] transition-settle hover:border-[#4A1D6B]/50 hover:bg-[#FAF8FD] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#4A1D6B]"
              >
                {translate(language, 'hero.secondaryCta')}
              </button>
            </div>
            <p className="mt-5 text-xs text-[#524C63]">
              Discover. Understand. Verify. Apply — always linking directly to official portals.
            </p>
          </div>

          {/* Interactive Dashboard Preview Card (Section 37) */}
          <div className="lg:col-span-6">
            <div className="h-full rounded-2xl border border-[#E6E2EE] bg-white p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6E2EE] pb-4">
                <div>
                  <div className="font-display text-base font-semibold text-[#181424]">
                    Sample Student Feed Preview
                  </div>
                  <div className="mt-0.5 text-xs text-[#524C63]">
                    Female · B.Tech · AI &amp; ML · 3rd Year · Andhra Pradesh · CGPA 8.4
                  </div>
                </div>
                <span className="font-mono text-xs font-medium text-[#4A1D6B]">Profile 85% complete</span>
              </div>

              <div className="mt-4 space-y-3">
                <div className="rounded-xl border border-[#E6E2EE] bg-[#FAF9FC] p-4">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#524C63]">
                    <span>Scholarship · Women in Technical Education · DEMO DATA</span>
                    <span className="font-medium text-[#15803D]">Strong profile match</span>
                  </div>
                  <div className="mt-1.5 font-display text-base font-semibold text-[#181424]">
                    AICTE Pragati Scholarship for Girl Students
                  </div>
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#524C63]">
                    <span className="inline-flex items-center gap-1">
                      <Check className="h-3.5 w-3.5 text-[#15803D]" /> Female student
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Check className="h-3.5 w-3.5 text-[#15803D]" /> Technical degree
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Check className="h-3.5 w-3.5 text-[#15803D]" /> Verified Official Source
                    </span>
                  </div>
                </div>

                <div className="rounded-xl border border-[#E6E2EE] bg-[#FAF9FC] p-4">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#524C63]">
                    <span>Fellowship · Computational Research · DEMO DATA</span>
                    <span className="font-medium text-[#4A1D6B]">Good profile match</span>
                  </div>
                  <div className="mt-1.5 font-display text-base font-semibold text-[#181424]">
                    Undergraduate Computational Sciences &amp; AI Research Fellowship
                  </div>
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#524C63]">
                    <span className="inline-flex items-center gap-1">
                      <Check className="h-3.5 w-3.5 text-[#15803D]" /> Matches AI &amp; Research interests
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Check className="h-3.5 w-3.5 text-[#15803D]" /> CGPA 8.4 compatible
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-lg border border-[#E6E2EE] bg-white px-4 py-2.5 text-xs text-[#524C63]">
                  <span>SheScholar never guarantees eligibility — verify on official portal.</span>
                  <button
                    type="button"
                    onClick={() => onNavigate('auth')}
                    className="font-semibold text-[#4A1D6B] hover:underline whitespace-nowrap"
                  >
                    Try Demo Profile →
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="border-y border-[#E6E2EE] bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-bold text-[#181424] sm:text-3xl">How SheScholar Works</h2>
            <p className="mt-2 text-sm text-[#524C63]">
              A transparent, four-step workflow designed to replace scattered links with clarity.
            </p>
          </div>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                num: '01',
                title: 'Build Your Profile',
                desc: 'Share your education level, branch, year, interests, and optional eligibility attributes.',
              },
              {
                num: '02',
                title: 'Discover Matches',
                desc: 'Rule-based eligibility filtering paired with semantic matching surfaces relevant programs.',
              },
              {
                num: '03',
                title: 'Understand Why',
                desc: 'See every matched condition, missing requirement, and official document checklist clearly.',
              },
              {
                num: '04',
                title: 'Never Miss a Deadline',
                desc: 'Save opportunities, track application checklists, and set timely deadline reminders.',
              },
            ].map((step) => (
              <div key={step.num} className="rounded-xl border border-[#E6E2EE] bg-[#FAF9FC] p-5">
                <div className="font-mono text-xs font-semibold text-[#4A1D6B]">{step.num}.</div>
                <h3 className="mt-2 font-display text-base font-semibold text-[#181424]">{step.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#524C63]">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#181424] sm:text-3xl">
              Explore Opportunity Pathways
            </h2>
            <p className="mt-1.5 text-sm text-[#524C63]">
              Filter verified student programs across government portals, universities, and foundations.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('opportunities')}
            className="text-sm font-semibold text-[#4A1D6B] hover:underline whitespace-nowrap"
          >
            View all opportunities →
          </button>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map(({ label, type, desc, Icon }) => (
            <button
              key={label}
              type="button"
              onClick={() => onExploreCategory(type)}
              className="flex items-start gap-4 rounded-xl border border-[#E6E2EE] bg-white p-5 text-left transition-settle hover:border-[#4A1D6B]/50 focus-visible:outline-2 focus-visible:outline-[#4A1D6B]"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#F3EEF9] text-[#4A1D6B]">
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <div className="font-display text-base font-semibold text-[#181424]">{label}</div>
                <p className="mt-1 text-sm text-[#524C63]">{desc}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Trust & Safety Section with Editorial Asset */}
      <section className="border-y border-[#E6E2EE] bg-white py-14">
        <div className="mx-auto grid max-w-7xl items-stretch gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-5">
            <div className="h-full overflow-hidden rounded-xl border border-[#E6E2EE] bg-[#FAF9FC]">
              <img
                src="/src/assets/images/scholar_research_desk_1796487393352.jpg"
                alt="Female engineering student studying at a sunlit university desk"
                referrerPolicy="no-referrer"
                className="h-64 w-full object-cover lg:h-full"
              />
            </div>
          </div>
          <div className="flex flex-col justify-center lg:col-span-7">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#15803D]">
              <ShieldCheck className="h-4 w-4" />
              <span>Source Verification &amp; Student Privacy</span>
            </div>
            <h2 className="headline-balance mt-2 font-display text-2xl font-bold text-[#181424] sm:text-3xl">
              Verified information. Clear sources. No guesswork.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#524C63]">
              SheScholar references trusted Indian portals including the National Scholarship Portal (NSP),
              AICTE, UGC Student Corner, and myScheme alongside verified institutional programs. You always
              leave SheScholar to apply directly on the official organization’s domain.
            </p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {[
                { title: 'Official Sources & Dates', text: 'Every listing displays its source type and last verified date.' },
                { title: 'Direct Application Links', text: 'Clear external domain warning before leaving SheScholar.' },
                { title: 'Zero Sensitive Credentials', text: 'Never collects Aadhaar, OTP, bank details, or UPI PIN.' },
                { title: 'Explainable Matching', text: 'Shows exactly which profile attributes match or need review.' },
              ].map((item) => (
                <div key={item.title} className="rounded-lg border border-[#E6E2EE] bg-[#FAF9FC] p-4">
                  <div className="text-sm font-semibold text-[#181424]">{item.title}</div>
                  <p className="mt-1 text-xs leading-relaxed text-[#524C63]">{item.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Why SheScholar + Bottom CTA */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-[#E6E2EE] bg-[#4A1D6B] p-8 text-white sm:p-10">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <div className="inline-flex items-center gap-2 text-xs font-medium text-[#F4A3B1]">
                <Award className="h-4 w-4" />
                <span>Built for students across India · English, Telugu &amp; Hindi</span>
              </div>
              <h2 className="headline-balance mt-2 font-display text-2xl font-bold sm:text-3xl">
                Your next opportunity may be easier to find than you think.
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-white/85">
                Create your profile in under two minutes to unlock personalized recommendations, document
                checklists, and deadline reminders.
              </p>
            </div>
            <div className="flex lg:col-span-4 lg:justify-end">
              <button
                type="button"
                onClick={() => onNavigate('auth')}
                className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-semibold text-[#4A1D6B] transition-settle hover:bg-[#FAF8FD] whitespace-nowrap shrink-0"
              >
                <span>Create My Profile</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

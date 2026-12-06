import {
  ArrowDown,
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
import { IllustrationFrame } from '../components/IllustrationFrame';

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

const WORKFLOW_STEPS = [
  { num: '01', text: 'Student creates account' },
  { num: '02', text: 'Completes 6-step profile' },
  { num: '03', text: 'Adds branch, marks & goals' },
  { num: '04', text: 'Rule engine checks eligibility' },
  { num: '05', text: 'NLP ranks matching programs' },
  { num: '06', text: 'Student reviews checklist' },
  { num: '07', text: 'Applies on official portal' },
];

const GIRL_PATHWAYS = [
  {
    eyebrow: 'Scholarships & Grants',
    title: 'Merit & tuition support.',
    desc: 'Structured academic and income-threshold checks across AICTE Pragati, NSP schemes, and state awards so eligible girls never miss aid.',
    image: '/src/assets/images/girl_graduation_scholarship_1796535967379.jpg',
    alt: 'Illustration of a young Indian woman graduate with books and a scholarship scroll',
    cta: 'Explore scholarships',
    category: 'Scholarship',
    accentClass: 'border-b-4 border-[#C84B61] bg-[#FDF5F7]',
  },
  {
    eyebrow: 'Women in Tech & Internships',
    title: 'Code, build & intern.',
    desc: 'Skill-aligned engineering internships, coding cohorts, and women-in-tech mentorship tracks ranked for your branch and semester.',
    image: '/src/assets/images/girl_coding_fellowship_1796535966998.jpg',
    alt: 'Illustration of a young Indian woman engineering student coding at her desk with node diagrams',
    cta: 'Explore tech cohorts',
    category: 'Women in Tech',
    accentClass: 'border-b-4 border-[#4A1D6B] bg-[#F4EFF9]',
  },
  {
    eyebrow: 'Fellowships & Research',
    title: 'Collaborate & grow.',
    desc: 'University summer fellowships, lab cohorts, and verified certifications organized with document checklists and deadline reminders.',
    image: '/src/assets/images/girls_collaborative_stem_1796535965685.jpg',
    alt: 'Illustration of two young Indian female students collaborating with a laptop and tablet',
    cta: 'Explore fellowships',
    category: 'Fellowship',
    accentClass: 'border-b-4 border-[#D5AA50] bg-[#FAF6EB]',
  },
];

export function LandingPage({ language, onNavigate, onExploreCategory }: LandingPageProps) {
  return (
    <div className="pb-16 md:pb-0">
      {/* Diagonal Editorial Hero Section */}
      <section className="hero-diagonal-surface border-b border-[#E5DEEE]">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-20">
          <div className="lg:col-span-6">
            <p className="text-xs font-semibold tracking-wide text-[#4A1D6B]">
              Personalized Student Opportunity Discovery
            </p>
            <h1 className="headline-balance font-editorial mt-4 text-4xl font-normal leading-[1.02] tracking-tight text-[#181424] sm:text-6xl">
              One profile.
              <br />
              <em className="italic text-[#C84B61]">Many doors.</em>
              <br />
              A clearer journey.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#524C63]">
              {translate(language, 'hero.subtitle')}
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => onNavigate('auth')}
                className="inline-flex items-center gap-2 rounded-sm bg-[#4A1D6B] px-6 py-3.5 text-sm font-semibold text-white transition-settle hover:bg-[#381453] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#4A1D6B]"
              >
                <span>{translate(language, 'hero.primaryCta')}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <a
                href="#challenge"
                className="inline-flex items-center gap-1.5 border-b border-[#4A1D6B] pb-0.5 text-sm font-bold text-[#4A1D6B] transition-settle hover:text-[#381453] whitespace-nowrap shrink-0"
              >
                <span>Explore SheScholar</span>
                <ArrowDown className="h-3.5 w-3.5" />
              </a>
            </div>
            <p className="mt-7 text-xs text-[#6B647D]">
              Curated seed catalog includes DEMO DATA · Always verify final eligibility on official portals
            </p>
          </div>

          <div className="relative lg:col-span-6">
            <div className="relative mx-auto max-w-xl">
              <IllustrationFrame
                src="/src/assets/images/hero_girl_scholar_diagram_1796535966117.jpg"
                alt="Editorial illustration of an Indian female college student connecting with scholarships, coding, and research diagrams"
                fallbackTitle="SheScholar Opportunity Matching"
                className="aspect-[4/3] w-full rounded-sm border border-[#D8CFE6] bg-white shadow-[14px_14px_0px_rgba(74,29,107,0.14)]"
              />
              <div className="mt-4 sm:mt-0 sm:absolute sm:-bottom-4 sm:-left-4 bg-[#381453] px-4 py-3 text-white shadow-[6px_6px_0px_#D5AA50]">
                <div className="text-[11px] font-semibold text-[#EEC85A]">
                  Explainable Matching
                </div>
                <div className="mt-0.5 text-xs text-white/95">
                  Degree · Branch · Eligibility · Official Docs
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 01: The Discovery Challenge (Visual Diagram) */}
      <section id="challenge" className="border-b border-[#E5DEEE] bg-[#F4EFF9] py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#C84B61] font-mono text-xs font-bold text-white">
              01
            </span>
            <p className="text-xs font-semibold text-[#4A1D6B]">
              The Discovery Challenge
            </p>
          </div>

          <div className="mt-6 grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-6">
              <h2 className="headline-balance font-editorial text-3xl font-normal leading-[1.06] tracking-tight text-[#181424] sm:text-5xl">
                Scattered portals.
                <br />
                <em className="not-italic text-[#C84B61]">Unclear rules.</em>
                <br />
                Missed opportunities.
              </h2>
              <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#524C63] sm:text-base">
                Indian female students often discover scholarships and fellowships through forwarded messages, confusing PDFs, or after deadlines have already passed.
              </p>
            </div>

            <div className="space-y-4 lg:col-span-6">
              {[
                { label: 'Ananya · B.Tech AI & ML', portal: 'NSP & AICTE PDFs' },
                { label: 'Meera · B.Sc Physics', portal: 'University Notices' },
                { label: 'Divya · Diploma ECE', portal: 'Foundation Portals' },
              ].map((row) => (
                <div key={row.label} className="grid grid-cols-12 items-center gap-3">
                  <div className="col-span-6 flex items-center gap-2 text-xs font-bold text-[#381453] sm:col-span-5 sm:text-sm">
                    <GraduationCap className="h-4 w-4 shrink-0 text-[#C84B61]" />
                    <span className="truncate">{row.label}</span>
                  </div>
                  <div className="col-span-3 flex items-center sm:col-span-4">
                    <div className="h-0.5 w-full bg-gradient-to-r from-[#C84B61] to-[#D8CFE6]" />
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#C84B61]" />
                  </div>
                  <div className="col-span-3 text-right text-[11px] font-medium text-[#524C63] truncate">
                    {row.portal}
                  </div>
                </div>
              ))}

              <div className="mt-4 flex items-center gap-3.5 border border-[#D8CFE6] bg-[#FFFDF9] p-4">
                <BookOpen className="h-5 w-5 shrink-0 text-[#4A1D6B]" />
                <div>
                  <div className="text-sm font-bold text-[#181424]">Fragmented searches</div>
                  <div className="text-xs text-[#524C63]">
                    Dozens of tabs, hidden income/branch cutoffs, and no deadline tracking
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 02: The SheScholar Solution (Merge Diagram) */}
      <section className="border-b border-[#E5DEEE] bg-[#FFFDF9] py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#C84B61] font-mono text-xs font-bold text-white">
              02
            </span>
            <p className="text-xs font-semibold text-[#4A1D6B]">
              The SheScholar Idea · Illustrative
            </p>
          </div>

          <div className="mt-6 grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-6">
              <h2 className="headline-balance font-editorial text-3xl font-normal leading-[1.06] tracking-tight text-[#181424] sm:text-5xl">
                Bring verified
                <br />
                <em className="not-italic text-[#C84B61]">matches together.</em>
              </h2>
              <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#524C63] sm:text-base">
                One structured student profile, deterministic rule checks, and transparent explanations before you click through to the official portal.
              </p>
              <div className="mt-6 space-y-2.5 text-sm font-medium text-[#381453]">
                <div className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 shrink-0 text-[#15803D]" />
                  <span>Degree, branch &amp; semester compatibility verified</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 shrink-0 text-[#15803D]" />
                  <span>Income, state &amp; special criteria flagged transparently</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 shrink-0 text-[#15803D]" />
                  <span>Required documents &amp; deadline reminders in one tracker</span>
                </div>
              </div>
            </div>

            {/* 3-into-1 Merge Visual Diagram */}
            <div className="lg:col-span-6">
              <div className="grid grid-cols-3 gap-3">
                {[
                  { value: 'B.Tech', label: 'AI & ML · 3rd Yr' },
                  { value: '8.4 CGPA', label: 'Andhra Pradesh' },
                  { value: 'STEM', label: 'Scholarships & Labs' },
                ].map((node) => (
                  <div
                    key={node.value}
                    className="border-t-3 border-[#C84B61] bg-[#F4EFF9] px-3 py-4 text-center"
                  >
                    <div className="font-editorial text-lg font-semibold text-[#381453] sm:text-xl">
                      {node.value}
                    </div>
                    <div className="mt-1 text-[11px] text-[#524C63]">{node.label}</div>
                  </div>
                ))}

                <div className="relative col-span-3 bg-[#381453] px-5 py-7 text-center text-white">
                  <div className="absolute top-0 left-[14%] right-[14%] h-[3px] bg-[#C84B61]" />
                  <div className="text-xs font-semibold text-[#EEC85A]">
                    Verified Match Result
                  </div>
                  <div className="mt-1.5 font-editorial text-xl text-white">
                    AICTE Pragati &amp; Research Fellowships
                  </div>
                  <div className="mt-1 text-xs text-white/80">
                    Rule-based eligibility + semantic interest ranking · Verify on official domain
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 03: 7-Step Horizontal Workflow Line */}
      <section className="bg-[#381453] py-16 text-white lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#C84B61] font-mono text-xs font-bold text-white">
              03
            </span>
            <p className="text-xs font-semibold text-[#EEC85A]">How It Works</p>
          </div>
          <h2 className="headline-balance font-editorial mt-5 max-w-2xl text-3xl font-normal leading-[1.08] text-white sm:text-5xl">
            From a student profile to a confident application.
          </h2>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-7 lg:gap-3">
            {WORKFLOW_STEPS.map((step) => (
              <div key={step.num} className="relative border-t border-[#7E5CA0] pt-6">
                <span
                  aria-hidden="true"
                  className="absolute -top-[5px] left-0 h-2.5 w-2.5 rounded-full bg-[#EEC85A]"
                />
                <span className="font-mono text-xs font-bold text-[#EEC85A]">{step.num}</span>
                <p className="mt-2 text-xs leading-relaxed text-white/90">{step.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 04: Girls Diagrams & Student Pathways */}
      <section className="border-b border-[#E5DEEE] bg-[#FFFDF9] py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-3.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#C84B61] font-mono text-xs font-bold text-white">
                  04
                </span>
                <p className="text-xs font-semibold text-[#4A1D6B]">
                  Pathways for Girls in Academics &amp; Tech
                </p>
              </div>
              <h2 className="headline-balance font-editorial mt-5 text-3xl font-normal leading-[1.08] text-[#181424] sm:text-5xl">
                Every student track, clearly illustrated.
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('opportunities')}
              className="text-sm font-bold text-[#4A1D6B] hover:underline whitespace-nowrap"
            >
              Browse all verified opportunities →
            </button>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {GIRL_PATHWAYS.map((card) => (
              <article
                key={card.title}
                className={`flex flex-col justify-between overflow-hidden ${card.accentClass}`}
              >
                <div>
                  <IllustrationFrame
                    src={card.image}
                    alt={card.alt}
                    fallbackTitle={card.title}
                    className="aspect-[4/3] w-full border-b border-[#E5DEEE]"
                  />
                  <div className="p-6">
                    <p className="text-[11px] font-bold tracking-[0.12em] text-[#4A1D6B]">
                      {card.eyebrow}
                    </p>
                    <h3 className="font-editorial mt-2 text-2xl font-normal text-[#181424]">
                      {card.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#524C63]">{card.desc}</p>
                  </div>
                </div>
                <div className="px-6 pb-6">
                  <button
                    type="button"
                    onClick={() => onExploreCategory(card.category)}
                    className="inline-flex items-center gap-2 text-xs font-bold text-[#381453] hover:text-[#C84B61]"
                  >
                    <span>{card.cta}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Section 05: Opportunity Categories */}
      <section className="border-b border-[#E5DEEE] bg-[#F4EFF9] py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-editorial text-2xl font-normal text-[#181424] sm:text-4xl">
                Explore by Category
              </h2>
              <p className="mt-1.5 text-sm text-[#524C63]">
                Filter curated student programs across government portals, universities, and foundations.
              </p>
            </div>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {CATEGORIES.map(({ label, type, desc, Icon }) => (
              <button
                key={label}
                type="button"
                onClick={() => onExploreCategory(type)}
                className="flex items-start gap-4 border-t-4 border-[#C84B61] bg-[#FFFDF9] p-5 text-left transition-settle hover:border-[#4A1D6B] focus-visible:outline-2 focus-visible:outline-[#4A1D6B]"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F4EFF9] text-[#4A1D6B]">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <div className="font-editorial text-lg font-medium text-[#181424]">{label}</div>
                  <p className="mt-1 text-xs leading-relaxed text-[#524C63]">{desc}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Section 06: Trust, Safety & CTA Band */}
      <section className="bg-[#FFFDF9] py-16">
        <div className="mx-auto grid max-w-7xl items-stretch gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-5">
            <IllustrationFrame
              src="/src/assets/images/scholar_research_desk_1796487393352.jpg"
              alt="Female engineering student studying at a sunlit university desk"
              fallbackTitle="Verified Sources & Student Safety"
              className="h-64 w-full border border-[#D8CFE6] shadow-[12px_12px_0px_rgba(74,29,107,0.12)] lg:h-full"
            />
          </div>
          <div className="flex flex-col justify-center lg:col-span-7">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#15803D]">
              <ShieldCheck className="h-4 w-4" />
              <span>Source Verification &amp; Student Privacy</span>
            </div>
            <h2 className="headline-balance font-editorial mt-3 text-3xl font-normal text-[#181424] sm:text-4xl">
              Verified information. Clear sources. Zero guesswork.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#524C63]">
              SheScholar references trusted Indian portals including the National Scholarship Portal (NSP),
              AICTE, UGC Student Corner, and myScheme alongside verified institutional programs. You always
              leave SheScholar with an official domain confirmation before applying.
            </p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {[
                { title: 'Official Sources & Dates', text: 'Every listing shows its source domain and last verified date.' },
                { title: 'Direct Application Links', text: 'Warning modal previews the official URL before redirecting.' },
                { title: 'Zero Sensitive IDs', text: 'Never collects Aadhaar, OTP, bank passwords, or UPI PIN.' },
                { title: 'Multilingual Access', text: 'Available in English, Telugu (తెలుగు), and Hindi (हिन्दी).' },
              ].map((item) => (
                <div key={item.title} className="border border-[#E5DEEE] bg-[#F4EFF9]/60 p-4">
                  <div className="text-sm font-semibold text-[#181424]">{item.title}</div>
                  <p className="mt-1 text-xs leading-relaxed text-[#524C63]">{item.text}</p>
                </div>
              ))}
            </div>
            <div className="mt-7 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('auth')}
                className="inline-flex items-center gap-2 rounded-sm bg-[#4A1D6B] px-6 py-3 text-sm font-semibold text-white transition-settle hover:bg-[#381453] whitespace-nowrap shrink-0"
              >
                <Award className="h-4 w-4" />
                <span>Create My Student Profile</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

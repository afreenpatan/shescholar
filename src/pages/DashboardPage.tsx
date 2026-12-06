import { useEffect, useState } from 'react';
import { ArrowRight, BellRing, Bookmark, Clock, Sparkles } from 'lucide-react';
import type {
  ApplicationTrackItem,
  LanguageCode,
  Opportunity,
  RecommendationScore,
  StudentProfile,
} from '../types/sheScholar';
import { api } from '../services/api';
import { translate } from '../lib/i18n';
import { OpportunityCard } from '../components/OpportunityCard';
import { EmptyState, ErrorBanner, OpportunityGridSkeleton } from '../components/Skeletons';
import { IllustrationFrame } from '../components/IllustrationFrame';
import type { AppRoute } from '../components/Navbar';

interface DashboardPageProps {
  profile: StudentProfile | null;
  language: LanguageCode;
  onNavigate: (route: AppRoute) => void;
  onViewOpportunity: (id: string) => void;
  onFilterInterest: (interest: string) => void;
  onToggleSave: (id: string, currentlySaved: boolean) => Promise<void>;
  onOpenAssistant: () => void;
}

export function DashboardPage({
  profile,
  language,
  onNavigate,
  onViewOpportunity,
  onFilterInterest,
  onToggleSave,
  onOpenAssistant,
}: DashboardPageProps) {
  const [recommendations, setRecommendations] = useState<RecommendationScore[]>([]);
  const [savedItems, setSavedItems] = useState<Array<{ opportunity: Opportunity; deadlineInfo: RecommendationScore['deadlineInfo'] }>>([]);
  const [applications, setApplications] = useState<ApplicationTrackItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadDashboard() {
    setLoading(true);
    setError('');
    try {
      const [recRes, savedRes, appRes] = await Promise.all([
        api.getRecommendations(),
        api.getSaved(),
        api.getApplications(),
      ]);
      setRecommendations(recRes.recommendations);
      setSavedItems(savedRes.saved);
      setApplications(appRes.applications);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong while loading opportunities.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadDashboard();
  }, [profile?.updatedAt]);

  async function handleLocalToggleSave(id: string, currentlySaved: boolean) {
    await onToggleSave(id, currentlySaved);
    setRecommendations((prev) =>
      prev.map((r) => (r.opportunity.id === id ? { ...r, isSaved: !currentlySaved } : r))
    );
    const savedRes = await api.getSaved();
    setSavedItems(savedRes.saved);
  }

  const deadlineAlerts = recommendations
    .filter((r) => r.deadlineInfo.daysRemaining !== null && r.deadlineInfo.daysRemaining >= 0 && r.deadlineInfo.daysRemaining <= 30)
    .sort((a, b) => (a.deadlineInfo.daysRemaining ?? 99) - (b.deadlineInfo.daysRemaining ?? 99))
    .slice(0, 4);

  const closingSoonCount = recommendations.filter(
    (r) => r.deadlineInfo.daysRemaining !== null && r.deadlineInfo.daysRemaining >= 0 && r.deadlineInfo.daysRemaining <= 7
  ).length;

  const applyingCount = applications.filter((a) =>
    ['Planning to apply', 'Application started'].includes(a.status)
  ).length;
  const appliedCount = applications.filter((a) =>
    ['Applied', 'Interview/selection stage', 'Selected'].includes(a.status)
  ).length;

  const newlyVerified = [...recommendations]
    .sort((a, b) => b.opportunity.lastVerified.localeCompare(a.opportunity.lastVerified))
    .slice(0, 3);

  const completion = profile?.completionPercentage ?? 0;

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 pb-24 sm:px-6 lg:px-8">
      {/* Greeting + Profile Completion Header */}
      <div className="grid gap-6 rounded-2xl border border-[#E6E2EE] bg-white p-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <h1 className="font-display text-2xl font-bold text-[#181424] sm:text-3xl">
            {translate(language, 'dashboard.greeting')} {profile?.name || 'Student'}
          </h1>
          <p className="mt-1 text-sm text-[#524C63]">
            {translate(language, 'dashboard.subtitle')}
          </p>
          {profile && (
            <div className="mt-3 text-xs text-[#524C63]">
              {[profile.degree, profile.branch, profile.year, profile.state].filter(Boolean).join(' · ')}
              {profile.cgpa ? ` · CGPA ${profile.cgpa}` : ''}
            </div>
          )}
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onOpenAssistant}
              className="inline-flex items-center gap-2 rounded-lg border border-[#4A1D6B]/30 bg-[#FAF8FD] px-3.5 py-2 text-xs font-semibold text-[#4A1D6B] transition-settle hover:bg-[#F3EEF9]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Ask SheScholar Assistant</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('opportunities')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E6E2EE] px-3.5 py-2 text-xs font-medium text-[#181424] transition-settle hover:bg-[#FAF9FC]"
            >
              <span>Browse All Verified Opportunities</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#E6E2EE] bg-[#FAF9FC] p-4 sm:flex-row sm:items-center lg:col-span-5">
          <IllustrationFrame
            src="/src/assets/images/girl_graduation_scholarship_1796535967379.jpg"
            alt="Female scholar celebrating academic milestones"
            fallbackTitle="Your Scholar Journey"
            className="h-24 w-28 shrink-0 rounded-lg border border-[#E6E2EE] hidden sm:block"
          />
          <div className="flex-1">
            <div className="flex items-center justify-between gap-2 text-sm">
              <span className="font-semibold text-[#181424]">Profile {completion}% complete</span>
              <button
                type="button"
                onClick={() => onNavigate('onboarding')}
                className="text-xs font-semibold text-[#4A1D6B] hover:underline whitespace-nowrap"
              >
                {translate(language, 'dashboard.completeProfile')}
              </button>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#E6E2EE]">
              <div
                className="h-full rounded-full bg-[#4A1D6B] transition-all duration-300"
                style={{ width: `${completion}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-[#524C63]">
              {profile?.completionTip || 'Add your interests to improve recommendations.'}
            </p>
          </div>
        </div>
      </div>

      {/* Your Opportunity Activity (Tabular Figures) */}
      <section aria-label="Your Opportunity Activity">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {[
            { label: 'Recommended', value: recommendations.length },
            { label: 'Closing soon', value: closingSoonCount },
            { label: 'Saved', value: savedItems.length },
            { label: 'Applying', value: applyingCount },
            { label: 'Applied', value: appliedCount },
          ].map((stat) => (
            <div key={stat.label} className="rounded-xl border border-[#E6E2EE] bg-white px-4 py-3.5">
              <div className="text-xs text-[#524C63]">{stat.label}</div>
              <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#181424]">
                {stat.value}
              </div>
            </div>
          ))}
        </div>
      </section>

      {loading ? (
        <OpportunityGridSkeleton count={6} />
      ) : error ? (
        <ErrorBanner message={error} onRetry={loadDashboard} />
      ) : (
        <>
          {/* Deadline Alerts */}
          <section>
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#181424]">
                {translate(language, 'dashboard.deadlines')}
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('opportunities')}
                className="text-xs font-semibold text-[#4A1D6B] hover:underline"
              >
                See all deadlines
              </button>
            </div>

            {deadlineAlerts.length === 0 ? (
              <div className="mt-3 rounded-xl border border-[#E6E2EE] bg-white p-5 text-sm text-[#524C63]">
                You&apos;re all caught up. No immediate deadlines in your matched feed.
              </div>
            ) : (
              <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {deadlineAlerts.map((item) => {
                  const urgent = (item.deadlineInfo.daysRemaining ?? 99) <= 7;
                  return (
                    <button
                      key={item.opportunity.id}
                      type="button"
                      onClick={() => onViewOpportunity(item.opportunity.id)}
                      className="flex flex-col justify-between rounded-xl border border-[#E6E2EE] bg-white p-4 text-left transition-settle hover:border-[#4A1D6B]/50"
                    >
                      <div>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-[#524C63]">{item.opportunity.type}</span>
                          <span
                            className={`inline-flex items-center gap-1 font-mono font-semibold tabular-nums ${
                              urgent ? 'text-[#B91C1C]' : 'text-[#B45309]'
                            }`}
                          >
                            <Clock className="h-3 w-3" />
                            {item.deadlineInfo.label}
                          </span>
                        </div>
                        <div className="mt-2 font-display text-sm font-semibold text-[#181424] line-clamp-2">
                          {item.opportunity.title}
                        </div>
                      </div>
                      <div className="mt-3 flex items-center justify-between text-xs text-[#524C63]">
                        <span className="font-mono tabular-nums">{item.opportunity.deadline}</span>
                        <span className="font-medium text-[#4A1D6B]">Review →</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {/* Recommended for You */}
          <section>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-xl font-bold text-[#181424]">
                  {translate(language, 'dashboard.recommended')}
                </h2>
                <p className="text-xs text-[#524C63]">
                  Ranked using deterministic eligibility + profile relevance + NLP interest similarity.
                </p>
              </div>
              <span className="text-xs text-[#524C63]">
                {translate(language, 'common.verifyDisclaimer')}
              </span>
            </div>

            {recommendations.length === 0 ? (
              <div className="mt-4">
                <EmptyState
                  title="Complete more of your profile to discover better matches."
                  description="Add your education level, branch, and interests so SheScholar can surface relevant opportunities."
                  actionLabel="Complete Profile"
                  onAction={() => onNavigate('onboarding')}
                />
              </div>
            ) : (
              <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {recommendations.slice(0, 6).map((rec) => (
                  <OpportunityCard
                    key={rec.opportunity.id}
                    opportunity={rec.opportunity}
                    matchLabel={rec.matchLabel}
                    reasons={rec.reasons}
                    cautions={rec.cautions}
                    deadlineInfo={rec.deadlineInfo}
                    isSaved={rec.isSaved}
                    language={language}
                    onViewDetails={onViewOpportunity}
                    onToggleSave={handleLocalToggleSave}
                  />
                ))}
              </div>
            )}
          </section>

          {/* Based on Your Interests + Saved Preview */}
          <div className="grid gap-6 lg:grid-cols-12">
            <section className="rounded-xl border border-[#E6E2EE] bg-white p-5 lg:col-span-5">
              <h2 className="font-display text-base font-bold text-[#181424]">
                {translate(language, 'dashboard.byInterest')}
              </h2>
              <p className="mt-1 text-xs text-[#524C63]">
                Jump directly into opportunities aligned with your selected focus areas.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {(profile?.interests && profile.interests.length > 0
                  ? profile.interests
                  : ['Artificial Intelligence', 'Research', 'Women in Tech']
                ).map((interest) => (
                  <button
                    key={interest}
                    type="button"
                    onClick={() => onFilterInterest(interest)}
                    className="rounded-lg border border-[#E6E2EE] bg-[#FAF9FC] px-3 py-1.5 text-xs font-medium text-[#181424] transition-settle hover:border-[#4A1D6B] hover:text-[#4A1D6B]"
                  >
                    {interest} →
                  </button>
                ))}
              </div>

              <div className="mt-6 border-t border-[#E6E2EE] pt-4">
                <h3 className="text-sm font-semibold text-[#181424]">
                  {translate(language, 'dashboard.new')}
                </h3>
                <ul className="mt-2.5 space-y-2.5">
                  {newlyVerified.map((item) => (
                    <li key={item.opportunity.id}>
                      <button
                        type="button"
                        onClick={() => onViewOpportunity(item.opportunity.id)}
                        className="w-full text-left text-xs hover:text-[#4A1D6B]"
                      >
                        <div className="font-medium text-[#181424]">{item.opportunity.title}</div>
                        <div className="text-[#524C63]">
                          {item.opportunity.organization} · Verified {item.opportunity.lastVerified}
                        </div>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            <section className="rounded-xl border border-[#E6E2EE] bg-white p-5 lg:col-span-7">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-[#181424]">
                  {translate(language, 'dashboard.saved')}
                </h2>
                <button
                  type="button"
                  onClick={() => onNavigate('saved')}
                  className="text-xs font-semibold text-[#4A1D6B] hover:underline"
                >
                  Open Tracker →
                </button>
              </div>
              {savedItems.length === 0 ? (
                <div className="mt-4 rounded-lg border border-[#E6E2EE] bg-[#FAF9FC] p-5 text-center">
                  <Bookmark className="mx-auto h-6 w-6 text-[#524C63]" />
                  <p className="mt-2 text-sm font-medium text-[#181424]">No saved opportunities yet</p>
                  <p className="mt-1 text-xs text-[#524C63]">
                    Save opportunities you want to revisit later or track deadlines for.
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate('opportunities')}
                    className="mt-3 rounded-lg bg-[#4A1D6B] px-3.5 py-1.5 text-xs font-medium text-white"
                  >
                    Explore Opportunities
                  </button>
                </div>
              ) : (
                <div className="mt-3 divide-y divide-[#E6E2EE]">
                  {savedItems.slice(0, 4).map(({ opportunity, deadlineInfo }) => (
                    <div key={opportunity.id} className="flex items-center justify-between gap-4 py-3">
                      <div className="min-w-0">
                        <button
                          type="button"
                          onClick={() => onViewOpportunity(opportunity.id)}
                          className="truncate text-left text-sm font-semibold text-[#181424] hover:text-[#4A1D6B]"
                        >
                          {opportunity.title}
                        </button>
                        <div className="text-xs text-[#524C63]">
                          {opportunity.organization} · {opportunity.type}
                        </div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="font-mono text-xs tabular-nums text-[#524C63]">
                          {deadlineInfo.label}
                        </span>
                        <button
                          type="button"
                          onClick={() => onViewOpportunity(opportunity.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#E6E2EE] px-2.5 py-1 text-xs font-medium text-[#4A1D6B]"
                        >
                          <BellRing className="h-3 w-3" />
                          <span>Track</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
}

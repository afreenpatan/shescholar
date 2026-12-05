import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Bell,
  Bookmark,
  Check,
  Clock,
  ExternalLink,
  FileText,
  ShieldCheck,
  ThumbsDown,
  ThumbsUp,
  XCircle,
} from 'lucide-react';
import type {
  ApplicationStatus,
  LanguageCode,
  Opportunity,
  RecommendationScore,
  UserAccount,
} from '../types/sheScholar';
import { api } from '../services/api';
import { translate } from '../lib/i18n';
import { OfficialSourceModal } from '../components/OfficialSourceModal';
import { ErrorBanner } from '../components/Skeletons';

interface OpportunityDetailPageProps {
  opportunityId: string;
  user: UserAccount | null;
  language: LanguageCode;
  onBack: () => void;
  onRequireAuth: () => void;
  onToggleSave: (id: string, currentlySaved: boolean) => Promise<void>;
}

const APPLICATION_STATUSES: ApplicationStatus[] = [
  'Saved',
  'Planning to apply',
  'Application started',
  'Applied',
  'Interview/selection stage',
  'Selected',
  'Not selected',
];

const FEEDBACK_REASONS = [
  'Not my field',
  'Not eligible',
  'Deadline passed',
  'Not interested',
  "Location doesn't work",
  'Other',
];

export function OpportunityDetailPage({
  opportunityId,
  user,
  language,
  onBack,
  onRequireAuth,
  onToggleSave,
}: OpportunityDetailPageProps) {
  const [opportunity, setOpportunity] = useState<Opportunity | null>(null);
  const [eligibility, setEligibility] = useState<RecommendationScore['eligibility'] | null>(null);
  const [deadlineInfo, setDeadlineInfo] = useState<RecommendationScore['deadlineInfo'] | null>(null);
  const [recommendation, setRecommendation] = useState<RecommendationScore | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [appStatus, setAppStatus] = useState<ApplicationStatus>('Planning to apply');
  const [trackerNotes, setTrackerNotes] = useState('');
  const [checklist, setChecklist] = useState<Record<string, boolean>>({});
  const [reminderDays, setReminderDays] = useState<number>(7);
  const [statusMessage, setStatusMessage] = useState('');
  const [externalModalUrl, setExternalModalUrl] = useState<string | null>(null);
  const [showOriginalNotice, setShowOriginalNotice] = useState(false);

  const [feedbackSent, setFeedbackSent] = useState<'up' | 'down' | null>(null);
  const [showDislikeReasons, setShowDislikeReasons] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadDetail() {
    setLoading(true);
    setError('');
    try {
      const res = await api.getOpportunity(opportunityId);
      setOpportunity(res.opportunity);
      setEligibility(res.eligibility);
      setDeadlineInfo(res.deadlineInfo);
      setRecommendation(res.recommendation);
      setIsSaved(res.isSaved);
      if (res.applicationStatus) {
        setAppStatus(res.applicationStatus);
      }
      if (user) {
        const appsRes = await api.getApplications();
        const existing = appsRes.applications.find((a) => a.opportunityId === opportunityId);
        if (existing) {
          setAppStatus(existing.status);
          setTrackerNotes(existing.notes);
          setChecklist(existing.checklistState);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong while loading this opportunity.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadDetail();
  }, [opportunityId]);

  async function handleSaveClick() {
    if (!user) {
      onRequireAuth();
      return;
    }
    await onToggleSave(opportunityId, isSaved);
    setIsSaved((s) => !s);
  }

  async function handleTrackApplication() {
    if (!user) {
      onRequireAuth();
      return;
    }
    try {
      await api.upsertApplication(opportunityId, appStatus, trackerNotes, checklist);
      setStatusMessage('Application tracker updated.');
    } catch (err) {
      setStatusMessage(err instanceof Error ? err.message : 'Could not update application tracker.');
    }
  }

  async function handleSetReminder() {
    if (!user) {
      onRequireAuth();
      return;
    }
    try {
      await api.createReminder(opportunityId, reminderDays);
      setStatusMessage(`In-app reminder scheduled for ${reminderDays} day(s) before the deadline.`);
    } catch (err) {
      setStatusMessage(err instanceof Error ? err.message : 'Could not schedule reminder.');
    }
  }

  async function handleFeedback(useful: boolean, reason = '') {
    if (!user) {
      onRequireAuth();
      return;
    }
    await api.submitFeedback(opportunityId, useful, reason);
    setFeedbackSent(useful ? 'up' : 'down');
    setShowDislikeReasons(false);
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-8">
        <div className="h-64 animate-pulse rounded-2xl border border-[#E6E2EE] bg-white" />
      </div>
    );
  }

  if (error || !opportunity || !eligibility || !deadlineInfo) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <ErrorBanner message={error || 'Opportunity not found.'} onRetry={loadDetail} onGoBack={onBack} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 pb-24 sm:px-6">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#524C63] hover:text-[#181424]"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>{translate(language, 'common.goBack')}</span>
      </button>

      {/* Overview Header */}
      <div className="mt-4 rounded-2xl border border-[#E6E2EE] bg-white p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#524C63]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-[#4A1D6B]">{opportunity.type}</span>
            <span aria-hidden="true">·</span>
            <span>{opportunity.sourceType}</span>
            {opportunity.isDemoData && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono font-semibold text-[#181424]">DEMO DATA</span>
              </>
            )}
          </div>
          <div className="inline-flex items-center gap-1.5 font-medium text-[#15803D]">
            <ShieldCheck className="h-4 w-4" />
            <span>
              {opportunity.verificationStatus.replace(/_/g, ' ')} · Last verified{' '}
              <span className="font-mono tabular-nums">{opportunity.lastVerified || 'Pending'}</span>
            </span>
          </div>
        </div>

        <h1 className="headline-balance mt-3 font-display text-2xl font-bold text-[#181424] sm:text-3xl">
          {opportunity.title}
        </h1>
        <p className="mt-1 text-base font-medium text-[#524C63]">{opportunity.organization}</p>

        {language !== 'en' && (
          <div className="mt-3">
            <button
              type="button"
              onClick={() => setShowOriginalNotice((s) => !s)}
              className="text-xs font-semibold text-[#4A1D6B] underline"
            >
              {translate(language, 'common.originalInfo')}
            </button>
            {showOriginalNotice && (
              <p className="mt-1 text-xs text-[#524C63]">
                Official opportunity titles, legal eligibility requirements, and document lists are kept in
                original official wording so meaning is never distorted.
              </p>
            )}
          </div>
        )}

        <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-[#E6E2EE] pt-5">
          <button
            type="button"
            onClick={() => setExternalModalUrl(opportunity.officialApplicationUrl)}
            className="inline-flex items-center gap-2 rounded-lg bg-[#4A1D6B] px-5 py-2.5 text-sm font-semibold text-white transition-settle hover:bg-[#381453]"
          >
            <span>Apply on Official Website</span>
            <ExternalLink className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleSaveClick}
            className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition-settle ${
              isSaved
                ? 'border-[#4A1D6B] bg-[#F3EEF9] text-[#4A1D6B]'
                : 'border-[#E6E2EE] bg-white text-[#181424] hover:border-[#4A1D6B]'
            }`}
          >
            <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
            <span>{isSaved ? translate(language, 'common.saved') : translate(language, 'common.save')}</span>
          </button>
          <div className="ml-auto flex items-center gap-2 font-mono text-xs tabular-nums text-[#524C63]">
            <Clock className="h-4 w-4 text-[#C84B61]" />
            <span>Deadline: {opportunity.deadline}</span>
            <span>({deadlineInfo.label})</span>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* Main Column */}
        <div className="space-y-6 lg:col-span-8">
          {/* About */}
          <section className="rounded-2xl border border-[#E6E2EE] bg-white p-6">
            <h2 className="font-display text-lg font-bold text-[#181424]">About</h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#524C63]">{opportunity.description}</p>
          </section>

          {/* Why SheScholar Recommended This */}
          <section className="rounded-2xl border border-[#E6E2EE] bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-[#181424]">
                Why SheScholar Recommended This
              </h2>
              {recommendation && (
                <span className="font-mono text-xs font-semibold text-[#4A1D6B]">
                  {recommendation.matchLabel} · Profile Relevance Score {recommendation.profileRelevanceScore}
                </span>
              )}
            </div>
            <p className="mt-1.5 text-xs text-[#524C63]">{eligibility.summary}</p>

            <div className="mt-4 space-y-2.5">
              {eligibility.checks.map((chk) => (
                <div
                  key={chk.field + chk.label}
                  className="flex items-start gap-2.5 rounded-lg border border-[#E6E2EE] bg-[#FAF9FC] px-3.5 py-2.5 text-sm"
                >
                  {chk.status === 'met' ? (
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]" />
                  ) : chk.status === 'unmet' ? (
                    <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#B91C1C]" />
                  ) : (
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]" />
                  )}
                  <div>
                    <div className="font-medium text-[#181424]">{chk.label}</div>
                    <div className="text-xs text-[#524C63]">{chk.detail}</div>
                  </div>
                </div>
              ))}
            </div>

            <p className="mt-4 text-xs font-medium text-[#181424]">
              Always verify final eligibility from the official source.
            </p>

            {/* Recommendation Feedback */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#E6E2EE] pt-4">
              <span className="text-xs font-medium text-[#524C63]">Was this recommendation useful?</span>
              {feedbackSent ? (
                <span className="text-xs font-semibold text-[#15803D]">
                  Thank you — your feedback improves future recommendations.
                </span>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void handleFeedback(true)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#E6E2EE] px-3 py-1.5 text-xs font-medium text-[#181424] hover:border-[#15803D]"
                  >
                    <ThumbsUp className="h-3.5 w-3.5" />
                    <span>Yes</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowDislikeReasons((s) => !s)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#E6E2EE] px-3 py-1.5 text-xs font-medium text-[#181424] hover:border-[#B91C1C]"
                  >
                    <ThumbsDown className="h-3.5 w-3.5" />
                    <span>Not relevant</span>
                  </button>
                </div>
              )}
            </div>

            {showDislikeReasons && (
              <div className="mt-3 rounded-xl border border-[#E6E2EE] bg-[#FAF9FC] p-3">
                <div className="text-xs font-medium text-[#181424]">Why was this not relevant?</div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {FEEDBACK_REASONS.map((reason) => (
                    <button
                      key={reason}
                      type="button"
                      onClick={() => void handleFeedback(false, reason)}
                      className="rounded-lg border border-[#E6E2EE] bg-white px-2.5 py-1 text-xs text-[#524C63] hover:border-[#4A1D6B] hover:text-[#181424]"
                    >
                      {reason}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* Benefits */}
          <section className="rounded-2xl border border-[#E6E2EE] bg-white p-6">
            <h2 className="font-display text-lg font-bold text-[#181424]">Benefits</h2>
            <ul className="mt-3 space-y-2 text-sm text-[#524C63]">
              {opportunity.benefits.map((b) => (
                <li key={b} className="flex items-start gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#4A1D6B]" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Required Documents */}
          <section className="rounded-2xl border border-[#E6E2EE] bg-white p-6">
            <h2 className="font-display text-lg font-bold text-[#181424]">Required Documents</h2>
            <p className="mt-1 text-xs text-[#524C63]">
              Checklist based on official guidelines. Check off items as you prepare your application.
            </p>
            <div className="mt-4 space-y-2.5">
              {opportunity.documents.map((doc) => {
                const checked = Boolean(checklist[doc.documentName]);
                return (
                  <label
                    key={doc.documentName}
                    className="flex cursor-pointer items-start gap-3 rounded-lg border border-[#E6E2EE] bg-[#FAF9FC] p-3 text-sm"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) =>
                        setChecklist((prev) => ({ ...prev, [doc.documentName]: e.target.checked }))
                      }
                      className="mt-0.5 h-4 w-4 rounded accent-[#4A1D6B]"
                    />
                    <div>
                      <div className="font-medium text-[#181424]">
                        {doc.documentName}{' '}
                        <span className="text-xs font-normal text-[#524C63]">
                          ({doc.required ? 'Required' : 'If applicable'})
                        </span>
                      </div>
                      {doc.description && (
                        <div className="text-xs text-[#524C63]">{doc.description}</div>
                      )}
                    </div>
                  </label>
                );
              })}
            </div>
          </section>
        </div>

        {/* Sidebar Column: Dates, Official Sources, Tracker, Reminders */}
        <aside className="space-y-6 lg:col-span-4">
          {/* Important Dates */}
          <div className="rounded-2xl border border-[#E6E2EE] bg-white p-5">
            <h2 className="font-display text-base font-bold text-[#181424]">Important Dates</h2>
            <dl className="mt-3 space-y-2.5 text-sm">
              <div className="flex justify-between">
                <dt className="text-[#524C63]">Application opens</dt>
                <dd className="font-mono tabular-nums font-medium text-[#181424]">
                  {opportunity.startDate || 'See official portal'}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#524C63]">Application deadline</dt>
                <dd className="font-mono tabular-nums font-semibold text-[#B91C1C]">
                  {opportunity.deadline}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#524C63]">Last verified</dt>
                <dd className="font-mono tabular-nums text-[#181424]">
                  {opportunity.lastVerified || 'Pending'}
                </dd>
              </div>
            </dl>
          </div>

          {/* Official Sources */}
          <div className="rounded-2xl border border-[#E6E2EE] bg-white p-5">
            <h2 className="font-display text-base font-bold text-[#181424]">Official Sources</h2>
            <div className="mt-3 space-y-2.5">
              <button
                type="button"
                onClick={() => setExternalModalUrl(opportunity.officialInfoUrl)}
                className="flex w-full items-center justify-between rounded-lg border border-[#E6E2EE] px-3.5 py-2.5 text-xs font-medium text-[#181424] hover:border-[#4A1D6B]"
              >
                <span>Visit Official Information</span>
                <ExternalLink className="h-3.5 w-3.5 text-[#4A1D6B]" />
              </button>
              <button
                type="button"
                onClick={() => setExternalModalUrl(opportunity.officialApplicationUrl)}
                className="flex w-full items-center justify-between rounded-lg bg-[#4A1D6B] px-3.5 py-2.5 text-xs font-semibold text-white hover:bg-[#381453]"
              >
                <span>Apply on Official Website</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </button>
            </div>
            <p className="mt-3 text-[11px] leading-relaxed text-[#524C63]">
              {translate(language, 'safety.notice')}
            </p>
          </div>

          {/* Track My Application */}
          <div className="rounded-2xl border border-[#E6E2EE] bg-white p-5">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-[#4A1D6B]" />
              <h2 className="font-display text-base font-bold text-[#181424]">Track My Application</h2>
            </div>
            <p className="mt-1 text-xs text-[#524C63]">
              SheScholar does not submit applications directly; use this tracker to stay organized.
            </p>
            <div className="mt-3 space-y-3">
              <select
                aria-label="Application status"
                value={appStatus}
                onChange={(e) => setAppStatus(e.target.value as ApplicationStatus)}
                className="w-full rounded-lg border border-[#E6E2EE] bg-white px-3 py-2 text-xs font-medium text-[#181424]"
              >
                {APPLICATION_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
              <textarea
                rows={3}
                value={trackerNotes}
                onChange={(e) => setTrackerNotes(e.target.value)}
                placeholder="Personal notes (e.g., pending bonafide letter from registrar)..."
                className="w-full rounded-lg border border-[#E6E2EE] px-3 py-2 text-xs text-[#181424]"
              />
              <button
                type="button"
                onClick={() => void handleTrackApplication()}
                className="w-full rounded-lg border border-[#4A1D6B] bg-[#FAF8FD] py-2 text-xs font-semibold text-[#4A1D6B] hover:bg-[#F3EEF9]"
              >
                Save Application Progress
              </button>
            </div>
          </div>

          {/* Remind Me */}
          <div className="rounded-2xl border border-[#E6E2EE] bg-white p-5">
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-[#4A1D6B]" />
              <h2 className="font-display text-base font-bold text-[#181424]">Remind Me</h2>
            </div>
            <div className="mt-3 flex gap-2">
              <select
                aria-label="Reminder lead time"
                value={reminderDays}
                onChange={(e) => setReminderDays(Number(e.target.value))}
                className="flex-1 rounded-lg border border-[#E6E2EE] bg-white px-3 py-2 text-xs font-medium text-[#181424]"
              >
                <option value={30}>30 days before</option>
                <option value={14}>14 days before</option>
                <option value={7}>7 days before</option>
                <option value={3}>3 days before</option>
                <option value={1}>1 day before</option>
              </select>
              <button
                type="button"
                onClick={() => void handleSetReminder()}
                className="rounded-lg bg-[#4A1D6B] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#381453]"
              >
                Set
              </button>
            </div>
            {statusMessage && (
              <p className="mt-2.5 text-xs font-medium text-[#15803D]">{statusMessage}</p>
            )}
          </div>
        </aside>
      </div>

      <OfficialSourceModal
        url={externalModalUrl}
        organization={opportunity.organization}
        language={language}
        onClose={() => setExternalModalUrl(null)}
      />
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Bell, Calendar, CheckSquare, Trash2 } from 'lucide-react';
import type {
  ApplicationStatus,
  ApplicationTrackItem,
  Opportunity,
  RecommendationScore,
  ReminderItem,
} from '../types/sheScholar';
import { api } from '../services/api';
import { EmptyState, ErrorBanner, OpportunityGridSkeleton } from '../components/Skeletons';

interface SavedTrackerPageProps {
  onViewOpportunity: (id: string) => void;
  onExplore: () => void;
  onToggleSave: (id: string, currentlySaved: boolean) => Promise<void>;
}

const TABS = ['Saved', 'Applying', 'Applied', 'Completed', 'Expired'] as const;
type TrackerTab = (typeof TABS)[number];

const STATUS_OPTIONS: ApplicationStatus[] = [
  'Saved',
  'Planning to apply',
  'Application started',
  'Applied',
  'Interview/selection stage',
  'Selected',
  'Not selected',
];

export function SavedTrackerPage({ onViewOpportunity, onExplore, onToggleSave }: SavedTrackerPageProps) {
  const [activeTab, setActiveTab] = useState<TrackerTab>('Saved');
  const [savedList, setSavedList] = useState<
    Array<{ opportunity: Opportunity; deadlineInfo: RecommendationScore['deadlineInfo'] }>
  >([]);
  const [applications, setApplications] = useState<ApplicationTrackItem[]>([]);
  const [reminders, setReminders] = useState<ReminderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [savingId, setSavingId] = useState<string | null>(null);

  async function loadAll() {
    setLoading(true);
    setError('');
    try {
      const [sRes, aRes, rRes] = await Promise.all([
        api.getSaved(),
        api.getApplications(),
        api.getReminders(),
      ]);
      setSavedList(sRes.saved);
      setApplications(aRes.applications);
      setReminders(rRes.reminders);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong while loading your tracker.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadAll();
  }, []);

  async function handleStatusChange(opportunityId: string, status: ApplicationStatus, notes: string, checklistState: Record<string, boolean>) {
    setSavingId(opportunityId);
    try {
      const res = await api.upsertApplication(opportunityId, status, notes, checklistState);
      setApplications((prev) => {
        const idx = prev.findIndex((a) => a.opportunityId === opportunityId);
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = res.application;
          return next;
        }
        return [res.application, ...prev];
      });
    } finally {
      setSavingId(null);
    }
  }

  async function handleRemoveSaved(id: string) {
    await onToggleSave(id, true);
    setSavedList((prev) => prev.filter((item) => item.opportunity.id !== id));
  }

  const appMap = new Map(applications.map((a) => [a.opportunityId, a]));

  const filteredItems = (() => {
    if (activeTab === 'Saved') {
      return savedList.filter((s) => s.deadlineInfo.status !== 'closed');
    }
    if (activeTab === 'Expired') {
      return savedList.filter((s) => s.deadlineInfo.status === 'closed');
    }
    return applications
      .filter((a) => {
        if (activeTab === 'Applying') return ['Saved', 'Planning to apply', 'Application started'].includes(a.status);
        if (activeTab === 'Applied') return ['Applied', 'Interview/selection stage'].includes(a.status);
        return ['Selected', 'Not selected'].includes(a.status);
      })
      .filter((a) => a.opportunity)
      .map((a) => ({
        opportunity: a.opportunity!,
        deadlineInfo: { daysRemaining: null, status: 'open' as const, label: a.opportunity!.deadline },
      }));
  })();

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 pb-24 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#181424] sm:text-3xl">My Opportunities</h1>
          <p className="mt-1 text-sm text-[#524C63]">
            Organize saved programs, update your application stages, and monitor scheduled deadline reminders.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1 rounded-xl border border-[#E6E2EE] bg-white p-1.5 w-fit">
        {TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`rounded-lg px-4 py-2 text-xs font-semibold transition-settle whitespace-nowrap ${
              activeTab === tab
                ? 'bg-[#4A1D6B] text-white'
                : 'text-[#524C63] hover:bg-[#FAF9FC] hover:text-[#181424]'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          {loading ? (
            <OpportunityGridSkeleton count={4} />
          ) : error ? (
            <ErrorBanner message={error} onRetry={loadAll} />
          ) : filteredItems.length === 0 ? (
            <EmptyState
              title={
                activeTab === 'Saved'
                  ? "You haven't saved any opportunities yet."
                  : `No opportunities in ${activeTab}`
              }
              description="Save opportunities you want to revisit later or start tracking an application from its details page."
              actionLabel="Explore Opportunities"
              onAction={onExplore}
            />
          ) : (
            <div className="space-y-4">
              {filteredItems.map(({ opportunity, deadlineInfo }) => {
                const tracked = appMap.get(opportunity.id);
                const currentStatus = tracked?.status ?? 'Saved';
                const currentNotes = tracked?.notes ?? '';
                return (
                  <div
                    key={opportunity.id}
                    className="rounded-xl border border-[#E6E2EE] bg-white p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="text-xs text-[#524C63]">
                          <span className="font-semibold text-[#4A1D6B]">{opportunity.type}</span>
                          <span aria-hidden="true"> · </span>
                          <span>{opportunity.organization}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => onViewOpportunity(opportunity.id)}
                          className="mt-1 text-left font-display text-lg font-semibold text-[#181424] hover:text-[#4A1D6B]"
                        >
                          {opportunity.title}
                        </button>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs tabular-nums text-[#524C63]">
                          Deadline: {opportunity.deadline} ({deadlineInfo.label})
                        </span>
                        {activeTab === 'Saved' && (
                          <button
                            type="button"
                            onClick={() => void handleRemoveSaved(opportunity.id)}
                            aria-label="Remove saved opportunity"
                            className="rounded-lg p-1.5 text-[#524C63] hover:bg-[#FDF2F4] hover:text-[#B91C1C]"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="mt-4 flex flex-col gap-3 border-t border-[#E6E2EE] pt-4 sm:flex-row sm:items-center">
                      <div className="flex items-center gap-2">
                        <CheckSquare className="h-4 w-4 text-[#4A1D6B]" />
                        <select
                          aria-label={`Application status for ${opportunity.title}`}
                          value={currentStatus}
                          disabled={savingId === opportunity.id}
                          onChange={(e) =>
                            void handleStatusChange(
                              opportunity.id,
                              e.target.value as ApplicationStatus,
                              currentNotes,
                              tracked?.checklistState ?? {}
                            )
                          }
                          className="rounded-lg border border-[#E6E2EE] bg-[#FAF9FC] px-3 py-1.5 text-xs font-medium text-[#181424]"
                        >
                          {STATUS_OPTIONS.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </div>

                      <input
                        type="text"
                        defaultValue={currentNotes}
                        placeholder="Add personal application notes and press Enter..."
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            void handleStatusChange(
                              opportunity.id,
                              currentStatus,
                              (e.target as HTMLInputElement).value,
                              tracked?.checklistState ?? {}
                            );
                          }
                        }}
                        onBlur={(e) => {
                          if (e.target.value !== currentNotes) {
                            void handleStatusChange(
                              opportunity.id,
                              currentStatus,
                              e.target.value,
                              tracked?.checklistState ?? {}
                            );
                          }
                        }}
                        className="flex-1 rounded-lg border border-[#E6E2EE] px-3 py-1.5 text-xs text-[#181424]"
                      />

                      <button
                        type="button"
                        onClick={() => onViewOpportunity(opportunity.id)}
                        className="rounded-lg border border-[#E6E2EE] px-3.5 py-1.5 text-xs font-semibold text-[#4A1D6B] hover:bg-[#FAF8FD] whitespace-nowrap"
                      >
                        Open Checklist
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Scheduled Reminders Sidebar */}
        <aside className="lg:col-span-4">
          <div className="rounded-xl border border-[#E6E2EE] bg-white p-5">
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-[#4A1D6B]" />
              <h2 className="font-display text-base font-bold text-[#181424]">Scheduled Reminders</h2>
            </div>
            {reminders.length === 0 ? (
              <p className="mt-3 text-xs text-[#524C63]">
                No reminders scheduled yet. Open any opportunity and click &ldquo;Remind Me&rdquo; to add a deadline alert.
              </p>
            ) : (
              <ul className="mt-4 space-y-3">
                {reminders.map((rem) => (
                  <li key={rem.id} className="rounded-lg border border-[#E6E2EE] bg-[#FAF9FC] p-3 text-xs">
                    <div className="font-semibold text-[#181424]">{rem.opportunityTitle}</div>
                    <div className="mt-1 flex items-center justify-between text-[#524C63]">
                      <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                        <Calendar className="h-3 w-3" />
                        Alert on {rem.reminderDate}
                      </span>
                      <span>{rem.daysBefore}d before</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

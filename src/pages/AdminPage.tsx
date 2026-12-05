import { useEffect, useState } from 'react';
import { BarChart3, CheckCircle2, Clock, Plus, RefreshCw, Shield, Trash2 } from 'lucide-react';
import type {
  AdminAnalytics,
  Opportunity,
  OpportunityType,
  UserAccount,
  VerificationLog,
  VerificationStatus,
} from '../types/sheScholar';
import { api, setAuthToken } from '../services/api';
import { ErrorBanner } from '../components/Skeletons';

interface AdminPageProps {
  user: UserAccount | null;
  onAdminAuthenticated: (user: UserAccount) => void;
}

export function AdminPage({ user, onAdminAuthenticated }: AdminPageProps) {
  const [authStatus, setAuthStatus] = useState<{ configured: boolean; source: string } | null>(null);
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState('');

  const [tab, setTab] = useState<'overview' | 'manage' | 'queue' | 'add'>('overview');
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [logs, setLogs] = useState<VerificationLog[]>([]);
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [statusNote, setStatusNote] = useState('');

  // Add/Edit form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formTitle, setFormTitle] = useState('');
  const [formOrg, setFormOrg] = useState('');
  const [formType, setFormType] = useState<OpportunityType>('Scholarship');
  const [formDesc, setFormDesc] = useState('');
  const [formBenefits, setFormBenefits] = useState('');
  const [formEdu, setFormEdu] = useState('Undergraduate');
  const [formDegrees, setFormDegrees] = useState('B.Tech, B.E');
  const [formBranches, setFormBranches] = useState('Artificial Intelligence & Machine Learning, Computer Science');
  const [formGender, setFormGender] = useState('Female');
  const [formMinPct, setFormMinPct] = useState('');
  const [formIncomeLimit, setFormIncomeLimit] = useState('');
  const [formStates, setFormStates] = useState('All India');
  const [formStartDate, setFormStartDate] = useState(new Date().toISOString().slice(0, 10));
  const [formDeadline, setFormDeadline] = useState('2026-12-31');
  const [formDocs, setFormDocs] = useState('Academic Marksheet, Bonafide Certificate');
  const [formInfoUrl, setFormInfoUrl] = useState('https://scholarships.gov.in/');
  const [formAppUrl, setFormAppUrl] = useState('https://scholarships.gov.in/');
  const [formSourceUrl, setFormSourceUrl] = useState('https://scholarships.gov.in/');
  const [formVerification, setFormVerification] = useState<VerificationStatus>('VERIFIED_OFFICIAL');
  const [formNotes, setFormNotes] = useState('');

  useEffect(() => {
    void api.adminAuthStatus().then(setAuthStatus).catch(() => {});
  }, []);

  async function loadAdminData() {
    setLoading(true);
    setError('');
    try {
      const [ov, opps] = await Promise.all([api.getAdminOverview(), api.getAdminOpportunities()]);
      setAnalytics(ov.analytics);
      setLogs(ov.logs);
      setOpportunities(opps.opportunities);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load admin workspace.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (user?.role === 'admin') {
      void loadAdminData();
    }
  }, [user?.role]);

  async function handleClaimOrLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError('');
    try {
      const res = authStatus?.configured
        ? await api.adminLogin(passcode)
        : await api.adminClaim(passcode);
      setAuthToken(res.token);
      onAdminAuthenticated(res.user);
      setPasscode('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Authentication failed.');
    }
  }

  function startEdit(opp: Opportunity) {
    setEditingId(opp.id);
    setFormTitle(opp.title);
    setFormOrg(opp.organization);
    setFormType(opp.type);
    setFormDesc(opp.description);
    setFormBenefits(opp.benefits.join('\n'));
    setFormEdu(opp.educationLevels.join(', '));
    setFormDegrees(opp.degrees.join(', '));
    setFormBranches(opp.branches.join(', '));
    setFormGender(opp.gender);
    setFormMinPct(opp.minimumPercentage ? String(opp.minimumPercentage) : '');
    setFormIncomeLimit(opp.incomeLimit ? String(opp.incomeLimit) : '');
    setFormStates(opp.states.join(', '));
    setFormStartDate(opp.startDate);
    setFormDeadline(opp.deadline);
    setFormDocs(opp.documents.map((d) => d.documentName).join(', '));
    setFormInfoUrl(opp.officialInfoUrl);
    setFormAppUrl(opp.officialApplicationUrl);
    setFormSourceUrl(opp.sourceUrl);
    setFormVerification(opp.verificationStatus);
    setFormNotes(opp.notes ?? '');
    setTab('add');
  }

  async function handleSaveOpportunity(e: React.FormEvent) {
    e.preventDefault();
    setStatusNote('');
    const splitComma = (v: string) => v.split(',').map((s) => s.trim()).filter(Boolean);
    const payload: Partial<Opportunity> = {
      title: formTitle,
      organization: formOrg,
      type: formType,
      description: formDesc,
      benefits: formBenefits.split('\n').map((s) => s.trim()).filter(Boolean),
      educationLevels: splitComma(formEdu),
      degrees: splitComma(formDegrees),
      branches: splitComma(formBranches),
      years: ['1st Year', '2nd Year', '3rd Year', '4th Year'],
      gender: formGender,
      minimumPercentage: formMinPct ? Number(formMinPct) : null,
      incomeLimit: formIncomeLimit ? Number(formIncomeLimit) : null,
      states: splitComma(formStates),
      startDate: formStartDate,
      deadline: formDeadline,
      officialInfoUrl: formInfoUrl,
      officialApplicationUrl: formAppUrl,
      sourceUrl: formSourceUrl,
      sourceType: 'Official Institution',
      verificationStatus: formVerification,
      notes: formNotes,
      isDemoData: false,
      documents: splitComma(formDocs).map((d) => ({ documentName: d, required: true, description: '' })),
    };

    try {
      if (editingId) {
        await api.updateOpportunity(editingId, payload);
        setStatusNote('Opportunity updated and re-indexed for recommendations.');
      } else {
        await api.createOpportunity(payload);
        setStatusNote('Opportunity created and semantic vector precomputed.');
      }
      setEditingId(null);
      await loadAdminData();
      setTab('manage');
    } catch (err) {
      setStatusNote(err instanceof Error ? err.message : 'Unable to save opportunity.');
    }
  }

  async function handleVerifyAction(id: string, status: VerificationStatus, notes: string) {
    await api.verifyOpportunity(id, status, notes);
    setStatusNote(`Updated verification status to ${status}.`);
    await loadAdminData();
  }

  async function handleDelete(id: string) {
    await api.deleteOpportunity(id);
    setStatusNote('Opportunity removed.');
    await loadAdminData();
  }

  async function handleExpirySweep() {
    const res = await api.runExpirySweep();
    setStatusNote(
      `Expiry sweep complete: ${res.result.expiredCount} expired, ${res.result.closingSoonCount} closing soon, ${res.result.needsUpdateCount} flagged for review.`
    );
    await loadAdminData();
  }

  if (user?.role !== 'admin') {
    return (
      <div className="mx-auto max-w-md px-4 py-12 pb-24">
        <div className="rounded-2xl border border-[#E6E2EE] bg-white p-6 sm:p-8">
          <div className="flex items-center gap-2 text-[#4A1D6B]">
            <Shield className="h-5 w-5" />
            <h1 className="font-display text-xl font-bold text-[#181424]">Protected Admin Panel</h1>
          </div>
          <p className="mt-2 text-sm text-[#524C63]">
            {authStatus?.configured
              ? 'Enter the administrator passcode to manage verified opportunities and the verification queue.'
              : 'First-run setup: claim an administrator passcode (min. 8 characters) to lock and protect the Admin Panel.'}
          </p>

          {authError && (
            <div className="mt-4 rounded-lg border border-[#B91C1C]/30 bg-[#FDF2F4] px-3 py-2 text-xs text-[#B91C1C]">
              {authError}
            </div>
          )}

          <form onSubmit={handleClaimOrLogin} className="mt-5 space-y-4">
            <div>
              <label htmlFor="admin-passcode" className="block text-sm font-medium text-[#181424]">
                {authStatus?.configured ? 'Admin Passcode' : 'Create First-Run Admin Passcode'}
              </label>
              <input
                id="admin-passcode"
                type="password"
                required
                minLength={8}
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="Minimum 8 characters"
                className="mt-1 w-full rounded-lg border border-[#E6E2EE] px-3.5 py-2.5 text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-lg bg-[#4A1D6B] py-2.5 text-sm font-semibold text-white hover:bg-[#381453]"
            >
              {authStatus?.configured ? 'Sign In to Admin Console' : 'Claim Admin Access'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const verificationQueue = opportunities.filter(
    (o) => o.verificationStatus === 'PENDING_VERIFICATION' || o.verificationStatus === 'NEEDS_UPDATE'
  );

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 pb-24 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#181424]">SheScholar Admin Console</h1>
          <p className="text-sm text-[#524C63]">
            Verify official sources, monitor deadline automation, and review aggregated engagement analytics.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => void handleExpirySweep()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E6E2EE] bg-white px-3.5 py-2 text-xs font-medium text-[#181424] hover:border-[#4A1D6B]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Run Expiry Sweep</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setEditingId(null);
              setTab('add');
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#4A1D6B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#381453]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Opportunity</span>
          </button>
        </div>
      </div>

      {statusNote && (
        <div className="rounded-xl border border-[#15803D]/30 bg-white px-4 py-2.5 text-xs font-medium text-[#15803D]">
          {statusNote}
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-1 rounded-xl border border-[#E6E2EE] bg-white p-1.5 w-fit">
        {[
          { id: 'overview', label: 'Overview & Analytics' },
          { id: 'queue', label: `Verification Queue (${verificationQueue.length})` },
          { id: 'manage', label: `Opportunity Management (${opportunities.length})` },
          { id: 'add', label: editingId ? 'Edit Opportunity' : 'New Opportunity Form' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as typeof tab)}
            className={`rounded-lg px-4 py-2 text-xs font-semibold transition-settle ${
              tab === t.id ? 'bg-[#4A1D6B] text-white' : 'text-[#524C63] hover:text-[#181424]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="h-64 animate-pulse rounded-2xl border border-[#E6E2EE] bg-white" />
      ) : error ? (
        <ErrorBanner message={error} onRetry={loadAdminData} />
      ) : (
        <>
          {/* OVERVIEW & ANALYTICS */}
          {tab === 'overview' && analytics && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
                {[
                  { label: 'Total Users', value: analytics.totalUsers },
                  { label: 'Active Profiles', value: analytics.activeUsers },
                  { label: 'Total Opps', value: analytics.totalOpportunities },
                  { label: 'Active', value: analytics.activeOpportunities },
                  { label: 'Expired', value: analytics.expiredOpportunities },
                  { label: 'Pending Review', value: analytics.pendingVerificationCount },
                  { label: 'Needs Update', value: analytics.needsUpdateCount },
                ].map((k) => (
                  <div key={k.label} className="rounded-xl border border-[#E6E2EE] bg-white p-4">
                    <div className="text-xs text-[#524C63]">{k.label}</div>
                    <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#181424]">
                      {k.value}
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                <div className="rounded-2xl border border-[#E6E2EE] bg-white p-6">
                  <div className="flex items-center gap-2">
                    <BarChart3 className="h-4 w-4 text-[#4A1D6B]" />
                    <h2 className="font-display text-base font-bold text-[#181424]">
                      Opportunities by Category
                    </h2>
                  </div>
                  <div className="mt-4 space-y-3">
                    {analytics.categoryCounts.map((c) => {
                      const pct = Math.max(8, Math.round((c.count / Math.max(1, analytics.totalOpportunities)) * 100));
                      return (
                        <div key={c.category}>
                          <div className="flex justify-between text-xs">
                            <span className="font-medium text-[#181424]">{c.category}</span>
                            <span className="font-mono tabular-nums text-[#524C63]">{c.count}</span>
                          </div>
                          <div className="mt-1 h-2 rounded-full bg-[#FAF9FC]">
                            <div className="h-full rounded-full bg-[#4A1D6B]" style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-2xl border border-[#E6E2EE] bg-white p-6">
                  <h2 className="font-display text-base font-bold text-[#181424]">
                    Most Saved &amp; Viewed Opportunities
                  </h2>
                  <div className="mt-4 space-y-2.5">
                    {analytics.topSaved.map((item) => (
                      <div key={item.id} className="flex items-center justify-between border-b border-[#E6E2EE] pb-2 text-xs">
                        <div className="min-w-0 pr-3">
                          <div className="truncate font-semibold text-[#181424]">{item.title}</div>
                          <div className="text-[#524C63]">{item.organization}</div>
                        </div>
                        <span className="font-mono tabular-nums font-semibold text-[#4A1D6B] shrink-0">
                          {item.saveCount} saves
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Recent Audit Logs */}
              <div className="rounded-2xl border border-[#E6E2EE] bg-white p-6">
                <h2 className="font-display text-base font-bold text-[#181424]">Verification Audit Logs</h2>
                {logs.length === 0 ? (
                  <p className="mt-2 text-xs text-[#524C63]">No admin verification actions recorded yet.</p>
                ) : (
                  <div className="mt-3 overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-[#E6E2EE] text-[#524C63]">
                          <th className="py-2 pr-4">Action</th>
                          <th className="py-2 pr-4">Opportunity</th>
                          <th className="py-2 pr-4">Timestamp</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E6E2EE]">
                        {logs.slice(0, 8).map((l) => (
                          <tr key={l.id}>
                            <td className="py-2 pr-4 font-mono font-semibold text-[#4A1D6B]">{l.action}</td>
                            <td className="py-2 pr-4 text-[#181424]">{l.opportunityTitle || l.opportunityId}</td>
                            <td className="py-2 pr-4 font-mono tabular-nums text-[#524C63]">
                              {l.timestamp.slice(0, 19).replace('T', ' ')}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* VERIFICATION QUEUE */}
          {tab === 'queue' && (
            <div className="space-y-4">
              {verificationQueue.length === 0 ? (
                <div className="rounded-2xl border border-[#E6E2EE] bg-white p-8 text-center text-sm text-[#524C63]">
                  All opportunities in the queue have been reviewed.
                </div>
              ) : (
                verificationQueue.map((opp) => (
                  <div key={opp.id} className="rounded-xl border border-[#E6E2EE] bg-white p-5">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <div className="text-xs font-semibold text-[#B45309]">
                          {opp.verificationStatus} · Source: {opp.sourceUrl}
                        </div>
                        <h3 className="mt-1 font-display text-lg font-semibold text-[#181424]">{opp.title}</h3>
                        <p className="text-xs text-[#524C63]">{opp.organization}</p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            void handleVerifyAction(opp.id, 'VERIFIED_ORGANIZATION', 'Verified via admin queue')
                          }
                          className="inline-flex items-center gap-1 rounded-lg bg-[#15803D] px-3 py-1.5 text-xs font-semibold text-white"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>Verify</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            void handleVerifyAction(opp.id, 'NEEDS_UPDATE', 'Requested official source update')
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-[#E6E2EE] px-3 py-1.5 text-xs font-medium text-[#B45309]"
                        >
                          <Clock className="h-3.5 w-3.5" />
                          <span>Request Update</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDelete(opp.id)}
                          className="rounded-lg border border-[#E6E2EE] px-3 py-1.5 text-xs font-medium text-[#B91C1C]"
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* OPPORTUNITY MANAGEMENT TABLE */}
          {tab === 'manage' && (
            <div className="overflow-x-auto rounded-2xl border border-[#E6E2EE] bg-white">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E6E2EE] bg-[#FAF9FC] text-[#524C63]">
                    <th className="px-4 py-3">Title &amp; Organization</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Deadline</th>
                    <th className="px-4 py-3">Verification</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6E2EE]">
                  {opportunities.map((opp) => (
                    <tr key={opp.id} className="hover:bg-[#FAF9FC]">
                      <td className="px-4 py-3">
                        <div className="font-semibold text-[#181424]">{opp.title}</div>
                        <div className="text-[#524C63]">{opp.organization}</div>
                      </td>
                      <td className="px-4 py-3 text-[#181424]">{opp.type}</td>
                      <td className="px-4 py-3 font-mono tabular-nums text-[#181424]">{opp.deadline}</td>
                      <td className="px-4 py-3 font-mono text-[11px] font-medium text-[#4A1D6B]">
                        {opp.verificationStatus}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => startEdit(opp)}
                            className="rounded border border-[#E6E2EE] px-2.5 py-1 font-medium text-[#181424] hover:border-[#4A1D6B]"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void handleVerifyAction(
                                opp.id,
                                opp.verificationStatus === 'VERIFIED_OFFICIAL'
                                  ? 'PENDING_VERIFICATION'
                                  : 'VERIFIED_OFFICIAL',
                                'Toggled verification'
                              )
                            }
                            className="rounded border border-[#E6E2EE] px-2.5 py-1 font-medium text-[#15803D]"
                          >
                            {opp.verificationStatus.startsWith('VERIFIED') ? 'Unverify' : 'Verify'}
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDelete(opp.id)}
                            aria-label={`Delete ${opp.title}`}
                            className="rounded border border-[#E6E2EE] p-1 text-[#B91C1C] hover:bg-[#FDF2F4]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* ADD / EDIT OPPORTUNITY FORM */}
          {tab === 'add' && (
            <form onSubmit={handleSaveOpportunity} className="rounded-2xl border border-[#E6E2EE] bg-white p-6 space-y-4">
              <h2 className="font-display text-lg font-bold text-[#181424]">
                {editingId ? 'Edit Opportunity Record' : 'Add Verified Opportunity'}
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#181424]">Title</label>
                  <input
                    required
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#E6E2EE] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#181424]">Organization</label>
                  <input
                    required
                    value={formOrg}
                    onChange={(e) => setFormOrg(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#E6E2EE] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#181424]">Opportunity Type</label>
                  <select
                    value={formType}
                    onChange={(e) => setFormType(e.target.value as OpportunityType)}
                    className="mt-1 w-full rounded-lg border border-[#E6E2EE] px-3 py-2 text-sm bg-white"
                  >
                    {['Scholarship', 'Fellowship', 'Internship', 'Competition', 'Hackathon', 'Training', 'Certification', 'Women in Tech', 'Grant'].map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#181424]">Gender Eligibility</label>
                  <select
                    value={formGender}
                    onChange={(e) => setFormGender(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#E6E2EE] px-3 py-2 text-sm bg-white"
                  >
                    <option value="Female">Female</option>
                    <option value="All">All</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#181424]">Description</label>
                  <textarea
                    required
                    rows={3}
                    value={formDesc}
                    onChange={(e) => setFormDesc(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#E6E2EE] px-3 py-2 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#181424]">Benefits (one per line)</label>
                  <textarea
                    rows={2}
                    value={formBenefits}
                    onChange={(e) => setFormBenefits(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#E6E2EE] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#181424]">Education Levels (comma-separated)</label>
                  <input value={formEdu} onChange={(e) => setFormEdu(e.target.value)} className="mt-1 w-full rounded-lg border border-[#E6E2EE] px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#181424]">Degrees (comma-separated)</label>
                  <input value={formDegrees} onChange={(e) => setFormDegrees(e.target.value)} className="mt-1 w-full rounded-lg border border-[#E6E2EE] px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#181424]">Branches (comma-separated)</label>
                  <input value={formBranches} onChange={(e) => setFormBranches(e.target.value)} className="mt-1 w-full rounded-lg border border-[#E6E2EE] px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#181424]">States / Location (comma-separated)</label>
                  <input value={formStates} onChange={(e) => setFormStates(e.target.value)} className="mt-1 w-full rounded-lg border border-[#E6E2EE] px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#181424]">Minimum Percentage (optional)</label>
                  <input type="number" value={formMinPct} onChange={(e) => setFormMinPct(e.target.value)} className="mt-1 w-full rounded-lg border border-[#E6E2EE] px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#181424]">Max Annual Income INR (optional)</label>
                  <input type="number" value={formIncomeLimit} onChange={(e) => setFormIncomeLimit(e.target.value)} className="mt-1 w-full rounded-lg border border-[#E6E2EE] px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#181424]">Start Date</label>
                  <input type="date" value={formStartDate} onChange={(e) => setFormStartDate(e.target.value)} className="mt-1 w-full rounded-lg border border-[#E6E2EE] px-3 py-2 text-sm font-mono" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#181424]">Deadline</label>
                  <input required type="date" value={formDeadline} onChange={(e) => setFormDeadline(e.target.value)} className="mt-1 w-full rounded-lg border border-[#E6E2EE] px-3 py-2 text-sm font-mono" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#181424]">Official Information URL</label>
                  <input required type="url" value={formInfoUrl} onChange={(e) => setFormInfoUrl(e.target.value)} className="mt-1 w-full rounded-lg border border-[#E6E2EE] px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#181424]">Official Application URL</label>
                  <input required type="url" value={formAppUrl} onChange={(e) => setFormAppUrl(e.target.value)} className="mt-1 w-full rounded-lg border border-[#E6E2EE] px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#181424]">Source URL</label>
                  <input required type="url" value={formSourceUrl} onChange={(e) => setFormSourceUrl(e.target.value)} className="mt-1 w-full rounded-lg border border-[#E6E2EE] px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#181424]">Verification Status</label>
                  <select
                    value={formVerification}
                    onChange={(e) => setFormVerification(e.target.value as VerificationStatus)}
                    className="mt-1 w-full rounded-lg border border-[#E6E2EE] px-3 py-2 text-sm bg-white"
                  >
                    <option value="VERIFIED_OFFICIAL">VERIFIED_OFFICIAL</option>
                    <option value="VERIFIED_ORGANIZATION">VERIFIED_ORGANIZATION</option>
                    <option value="PENDING_VERIFICATION">PENDING_VERIFICATION</option>
                    <option value="NEEDS_UPDATE">NEEDS_UPDATE</option>
                    <option value="EXPIRED">EXPIRED</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#181424]">Required Documents (comma-separated)</label>
                  <input value={formDocs} onChange={(e) => setFormDocs(e.target.value)} className="mt-1 w-full rounded-lg border border-[#E6E2EE] px-3 py-2 text-sm" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#181424]">Admin Notes</label>
                  <input value={formNotes} onChange={(e) => setFormNotes(e.target.value)} className="mt-1 w-full rounded-lg border border-[#E6E2EE] px-3 py-2 text-sm" />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setTab('manage')} className="rounded-lg border border-[#E6E2EE] px-4 py-2 text-xs font-medium text-[#181424]">
                  Cancel
                </button>
                <button type="submit" className="rounded-lg bg-[#4A1D6B] px-5 py-2 text-xs font-semibold text-white hover:bg-[#381453]">
                  {editingId ? 'Save Changes' : 'Publish Opportunity'}
                </button>
              </div>
            </form>
          )}
        </>
      )}
    </div>
  );
}

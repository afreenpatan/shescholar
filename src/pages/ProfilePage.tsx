import { useState } from 'react';
import { Check, RefreshCw, ShieldCheck } from 'lucide-react';
import type { LanguageCode, StudentProfile } from '../types/sheScholar';
import { LANGUAGES } from '../lib/i18n';
import { api } from '../services/api';

interface ProfilePageProps {
  profile: StudentProfile | null;
  language: LanguageCode;
  onProfileUpdated: (profile: StudentProfile) => void;
  onChangeLanguage: (lang: LanguageCode) => void;
  onOpenOnboarding: () => void;
}

export function ProfilePage({
  profile,
  language,
  onProfileUpdated,
  onChangeLanguage,
  onOpenOnboarding,
}: ProfilePageProps) {
  const [notificationsEnabled, setNotificationsEnabled] = useState(
    profile?.notificationsEnabled ?? true
  );
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  async function handleSaveSettings() {
    setSaving(true);
    setMessage('');
    try {
      const res = await api.saveProfile({
        notificationsEnabled,
        preferredLanguage: language,
      });
      onProfileUpdated(res.profile);
      setMessage('Preferences saved.');
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Could not save preferences.');
    } finally {
      setSaving(false);
    }
  }

  async function handleClearPersonalization() {
    await api.clearPersonalization();
    setMessage('Recommendation feedback history cleared.');
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 pb-24 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E6E2EE] bg-white p-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#181424]">
            {profile?.name || 'Student Profile'}
          </h1>
          <p className="mt-1 text-sm text-[#524C63]">
            Profile {profile?.completionPercentage ?? 0}% complete · {profile?.completionTip}
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenOnboarding}
          className="rounded-lg bg-[#4A1D6B] px-4 py-2 text-sm font-semibold text-white hover:bg-[#381453]"
        >
          Edit Full Profile Wizard
        </button>
      </div>

      {/* Summary Details */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-[#E6E2EE] bg-white p-6">
          <h2 className="font-display text-base font-bold text-[#181424]">Academic &amp; Location</h2>
          <dl className="mt-4 space-y-2.5 text-sm">
            <div className="flex justify-between">
              <dt className="text-[#524C63]">Education</dt>
              <dd className="font-medium text-[#181424]">
                {profile?.educationLevel || 'Not set'} {profile?.degree ? `(${profile.degree})` : ''}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#524C63]">Branch</dt>
              <dd className="font-medium text-[#181424]">{profile?.branch || 'Not set'}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#524C63]">Year</dt>
              <dd className="font-medium text-[#181424]">{profile?.year || 'Not set'}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#524C63]">CGPA</dt>
              <dd className="font-mono tabular-nums font-medium text-[#181424]">
                {profile?.cgpa ?? 'Not specified'}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#524C63]">State</dt>
              <dd className="font-medium text-[#181424]">{profile?.state || 'Not set'}</dd>
            </div>
          </dl>
        </div>

        <div className="rounded-2xl border border-[#E6E2EE] bg-white p-6">
          <h2 className="font-display text-base font-bold text-[#181424]">Interests &amp; Preferences</h2>
          <div className="mt-4 space-y-3 text-sm">
            <div>
              <div className="text-xs font-medium text-[#524C63]">Selected Interests</div>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {(profile?.interests ?? []).length > 0
                  ? profile!.interests.map((i) => (
                      <span
                        key={i}
                        className="rounded-md border border-[#E6E2EE] bg-[#FAF9FC] px-2.5 py-1 text-xs font-medium text-[#181424]"
                      >
                        {i}
                      </span>
                    ))
                  : 'None selected yet'}
              </div>
            </div>
            <div>
              <div className="text-xs font-medium text-[#524C63]">Opportunity Types</div>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {(profile?.preferences ?? []).length > 0
                  ? profile!.preferences.map((p) => (
                      <span
                        key={p}
                        className="rounded-md border border-[#E6E2EE] bg-[#FAF9FC] px-2.5 py-1 text-xs font-medium text-[#4A1D6B]"
                      >
                        {p}
                      </span>
                    ))
                  : 'None selected yet'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Preferences & Privacy */}
      <div className="rounded-2xl border border-[#E6E2EE] bg-white p-6 space-y-5">
        <h2 className="font-display text-base font-bold text-[#181424]">
          Notification, Language &amp; Privacy Controls
        </h2>

        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E6E2EE] pb-4">
          <div>
            <div className="text-sm font-medium text-[#181424]">In-App Deadline Reminders</div>
            <div className="text-xs text-[#524C63]">
              Turn off to disable reminder alerts. SheScholar never sends spam.
            </div>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              checked={notificationsEnabled}
              onChange={(e) => setNotificationsEnabled(e.target.checked)}
              className="h-4 w-4 rounded accent-[#4A1D6B]"
            />
            <span>{notificationsEnabled ? 'Enabled' : 'Disabled'}</span>
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E6E2EE] pb-4">
          <div>
            <div className="text-sm font-medium text-[#181424]">Interface Language</div>
            <div className="text-xs text-[#524C63]">
              Official scholarship titles remain in original official wording for legal accuracy.
            </div>
          </div>
          <select
            value={language}
            onChange={(e) => onChangeLanguage(e.target.value as LanguageCode)}
            className="rounded-lg border border-[#E6E2EE] bg-[#FAF9FC] px-3 py-2 text-xs font-medium text-[#181424]"
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.native} ({l.label})
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-2 text-xs text-[#524C63]">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]" />
            <span>You can reset recommendation feedback history anytime.</span>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => void handleClearPersonalization()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E6E2EE] px-3.5 py-2 text-xs font-medium text-[#181424] hover:bg-[#FAF9FC]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Clear Personalization Data</span>
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSaveSettings()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#4A1D6B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#381453]"
            >
              <Check className="h-3.5 w-3.5" />
              <span>{saving ? 'Saving...' : 'Save Settings'}</span>
            </button>
          </div>
        </div>

        {message && <p className="text-xs font-semibold text-[#15803D]">{message}</p>}
      </div>
    </div>
  );
}

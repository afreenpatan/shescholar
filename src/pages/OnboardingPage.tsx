import { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, ShieldCheck } from 'lucide-react';
import type { StudentProfile } from '../types/sheScholar';
import { api } from '../services/api';

interface OnboardingPageProps {
  initialProfile: StudentProfile | null;
  onComplete: (profile: StudentProfile) => void;
}

const INTEREST_OPTIONS = [
  'Artificial Intelligence',
  'Machine Learning',
  'Data Science',
  'Software Development',
  'Cybersecurity',
  'Cloud Computing',
  'Electronics',
  'Research',
  'Entrepreneurship',
  'Digital Marketing',
  'Design',
  'Finance',
  'Healthcare',
  'Social Impact',
  'Leadership',
  'Content Creation',
];

const PREFERENCE_OPTIONS = [
  'Scholarships',
  'Fellowships',
  'Internships',
  'Competitions',
  'Hackathons',
  'Training',
  'Certifications',
  'Research opportunities',
  'Women in Tech',
  'Entrepreneurship programs',
  'Grants',
];

const STATES_INDIA = [
  'Andhra Pradesh',
  'Telangana',
  'Karnataka',
  'Tamil Nadu',
  'Maharashtra',
  'Kerala',
  'Delhi',
  'Gujarat',
  'Uttar Pradesh',
  'West Bengal',
  'Rajasthan',
  'Other Indian State / UT',
];

export function OnboardingPage({ initialProfile, onComplete }: OnboardingPageProps) {
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState<Partial<StudentProfile>>({
    name: initialProfile?.name ?? '',
    ageRange: initialProfile?.ageRange ?? '18-21',
    gender: initialProfile?.gender ?? 'Female',
    state: initialProfile?.state ?? 'Andhra Pradesh',
    district: initialProfile?.district ?? '',
    city: initialProfile?.city ?? '',
    college: initialProfile?.college ?? '',
    educationLevel: initialProfile?.educationLevel ?? 'Undergraduate',
    degree: initialProfile?.degree ?? 'B.Tech',
    branch: initialProfile?.branch ?? 'Artificial Intelligence & Machine Learning',
    year: initialProfile?.year ?? '3rd Year',
    studyMode: initialProfile?.studyMode ?? 'Full-time',
    graduationYear: initialProfile?.graduationYear ?? '2028',
    cgpa: initialProfile?.cgpa ?? null,
    percentage10: initialProfile?.percentage10 ?? null,
    percentage12: initialProfile?.percentage12 ?? null,
    achievements: initialProfile?.achievements ?? '',
    incomeRange: initialProfile?.incomeRange ?? '',
    category: initialProfile?.category ?? '',
    disability: initialProfile?.disability ?? 'None',
    singleGirlChild: initialProfile?.singleGirlChild ?? false,
    firstGeneration: initialProfile?.firstGeneration ?? false,
    interests: initialProfile?.interests ?? ['Artificial Intelligence', 'Machine Learning', 'Research'],
    preferences: initialProfile?.preferences ?? ['Scholarships', 'Internships', 'Fellowships'],
  });

  function toggleArrayItem(key: 'interests' | 'preferences', item: string) {
    const current = form[key] ?? [];
    const next = current.includes(item) ? current.filter((i) => i !== item) : [...current, item];
    setForm({ ...form, [key]: next });
  }

  async function handleFinish() {
    setSaving(true);
    setError('');
    try {
      const res = await api.saveProfile(form);
      onComplete(res.profile);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save your profile.');
    } finally {
      setSaving(false);
    }
  }

  const stepTitles = [
    'Basic Profile',
    'Education',
    'Academic Information',
    'Eligibility Attributes',
    'Interests',
    'Opportunity Preferences',
  ];

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 pb-24 sm:px-6">
      <div className="mb-6">
        <p className="text-xs font-semibold text-[#4A1D6B]">
          Step {step} of 6 · {stepTitles[step - 1]}
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold text-[#181424] sm:text-3xl">
          Let&apos;s find opportunities made for you.
        </h1>
        <div className="mt-4 grid grid-cols-6 gap-2" aria-label="Onboarding progress">
          {[1, 2, 3, 4, 5, 6].map((idx) => (
            <div
              key={idx}
              className={`h-1.5 rounded-full transition-settle ${
                idx <= step ? 'bg-[#4A1D6B]' : 'bg-[#E6E2EE]'
              }`}
            />
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-[#E6E2EE] bg-white p-6 sm:p-8">
        {error && (
          <div className="mb-4 rounded-lg border border-[#B91C1C]/30 bg-[#FDF2F4] px-4 py-2.5 text-sm text-[#B91C1C]">
            {error}
          </div>
        )}

        {/* Step 1: Basic Profile */}
        {step === 1 && (
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-[#181424]">Full Name</label>
              <input
                type="text"
                value={form.name ?? ''}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Your full name"
                className="mt-1 w-full rounded-lg border border-[#E6E2EE] px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#181424]">Gender</label>
              <select
                value={form.gender ?? ''}
                onChange={(e) => setForm({ ...form, gender: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[#E6E2EE] px-3.5 py-2.5 text-sm bg-white"
              >
                <option value="Female">Female</option>
                <option value="Non-binary">Non-binary</option>
                <option value="Male">Male</option>
                <option value="Prefer not to say">Prefer not to say</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-[#181424]">Age Range</label>
              <select
                value={form.ageRange ?? ''}
                onChange={(e) => setForm({ ...form, ageRange: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[#E6E2EE] px-3.5 py-2.5 text-sm bg-white"
              >
                <option value="14-17">14–17 years (School)</option>
                <option value="18-21">18–21 years</option>
                <option value="22-25">22–25 years</option>
                <option value="26+">26+ years</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-[#181424]">State</label>
              <select
                value={form.state ?? ''}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[#E6E2EE] px-3.5 py-2.5 text-sm bg-white"
              >
                {STATES_INDIA.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-[#181424]">District</label>
              <input
                type="text"
                value={form.district ?? ''}
                onChange={(e) => setForm({ ...form, district: e.target.value })}
                placeholder="e.g., Guntur"
                className="mt-1 w-full rounded-lg border border-[#E6E2EE] px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#181424]">City / Town</label>
              <input
                type="text"
                value={form.city ?? ''}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                placeholder="e.g., Vijayawada"
                className="mt-1 w-full rounded-lg border border-[#E6E2EE] px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#181424]">College / School (Optional)</label>
              <input
                type="text"
                value={form.college ?? ''}
                onChange={(e) => setForm({ ...form, college: e.target.value })}
                placeholder="Institution name"
                className="mt-1 w-full rounded-lg border border-[#E6E2EE] px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>
        )}

        {/* Step 2: Education */}
        {step === 2 && (
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-[#181424]">Education Level</label>
              <select
                value={form.educationLevel ?? ''}
                onChange={(e) => setForm({ ...form, educationLevel: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[#E6E2EE] px-3.5 py-2.5 text-sm bg-white"
              >
                <option value="School">School (Class 9–12)</option>
                <option value="Diploma">Diploma / Polytechnic</option>
                <option value="Undergraduate">Undergraduate</option>
                <option value="Postgraduate">Postgraduate</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-[#181424]">Degree</label>
              <select
                value={form.degree ?? ''}
                onChange={(e) => setForm({ ...form, degree: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[#E6E2EE] px-3.5 py-2.5 text-sm bg-white"
              >
                <option value="B.Tech">B.Tech</option>
                <option value="B.E">B.E</option>
                <option value="B.Sc">B.Sc</option>
                <option value="BCA">BCA</option>
                <option value="B.Com">B.Com</option>
                <option value="B.A">B.A</option>
                <option value="Diploma">Diploma</option>
                <option value="M.Tech">M.Tech</option>
                <option value="M.Sc">M.Sc</option>
                <option value="MCA">MCA</option>
                <option value="MBA">MBA</option>
                <option value="Class 9-12">Class 9–12</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-[#181424]">Branch / Specialization</label>
              <select
                value={form.branch ?? ''}
                onChange={(e) => setForm({ ...form, branch: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[#E6E2EE] px-3.5 py-2.5 text-sm bg-white"
              >
                <option value="Artificial Intelligence & Machine Learning">Artificial Intelligence &amp; Machine Learning</option>
                <option value="Computer Science">Computer Science &amp; Engineering</option>
                <option value="Data Science">Data Science</option>
                <option value="Information Technology">Information Technology</option>
                <option value="Electronics & Communication">Electronics &amp; Communication (ECE)</option>
                <option value="Mechanical">Mechanical Engineering</option>
                <option value="Civil">Civil Engineering</option>
                <option value="Business">Business / Commerce</option>
                <option value="Design">Design</option>
                <option value="School General">School / General Sciences</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-[#181424]">Current Year</label>
              <select
                value={form.year ?? ''}
                onChange={(e) => setForm({ ...form, year: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[#E6E2EE] px-3.5 py-2.5 text-sm bg-white"
              >
                <option value="1st Year">1st Year</option>
                <option value="2nd Year">2nd Year</option>
                <option value="3rd Year">3rd Year</option>
                <option value="4th Year">4th Year</option>
                <option value="Class 11">Class 11</option>
                <option value="Class 12">Class 12</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-[#181424]">Study Mode</label>
              <select
                value={form.studyMode ?? 'Full-time'}
                onChange={(e) => setForm({ ...form, studyMode: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[#E6E2EE] px-3.5 py-2.5 text-sm bg-white"
              >
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
                <option value="Distance / Online">Distance / Online</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-[#181424]">Expected Graduation Year</label>
              <input
                type="text"
                value={form.graduationYear ?? ''}
                onChange={(e) => setForm({ ...form, graduationYear: e.target.value })}
                placeholder="e.g., 2028"
                className="mt-1 w-full rounded-lg border border-[#E6E2EE] px-3.5 py-2.5 text-sm font-mono tabular-nums"
              />
            </div>
          </div>
        )}

        {/* Step 3: Academic Information (Skippable) */}
        {step === 3 && (
          <div className="space-y-4">
            <p className="text-sm text-[#524C63]">
              Academic scores help match merit scholarships and research fellowships. You may skip any field you prefer not to enter now.
            </p>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-sm font-medium text-[#181424]">Current CGPA (out of 10)</label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="10"
                  value={form.cgpa ?? ''}
                  onChange={(e) =>
                    setForm({ ...form, cgpa: e.target.value === '' ? null : Number(e.target.value) })
                  }
                  placeholder="e.g., 8.4"
                  className="mt-1 w-full rounded-lg border border-[#E6E2EE] px-3.5 py-2.5 text-sm font-mono tabular-nums"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#181424]">10th Percentage</label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="100"
                  value={form.percentage10 ?? ''}
                  onChange={(e) =>
                    setForm({ ...form, percentage10: e.target.value === '' ? null : Number(e.target.value) })
                  }
                  placeholder="e.g., 92"
                  className="mt-1 w-full rounded-lg border border-[#E6E2EE] px-3.5 py-2.5 text-sm font-mono tabular-nums"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#181424]">12th / Diploma %</label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="100"
                  value={form.percentage12 ?? ''}
                  onChange={(e) =>
                    setForm({ ...form, percentage12: e.target.value === '' ? null : Number(e.target.value) })
                  }
                  placeholder="e.g., 90"
                  className="mt-1 w-full rounded-lg border border-[#E6E2EE] px-3.5 py-2.5 text-sm font-mono tabular-nums"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-[#181424]">
                Academic Achievements / Projects (Optional)
              </label>
              <textarea
                rows={3}
                value={form.achievements ?? ''}
                onChange={(e) => setForm({ ...form, achievements: e.target.value })}
                placeholder="e.g., Python & ML projects, hackathon finalist, open-source contributor"
                className="mt-1 w-full rounded-lg border border-[#E6E2EE] px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>
        )}

        {/* Step 4: Eligibility Attributes (Optional + Privacy Explained) */}
        {step === 4 && (
          <div className="space-y-5">
            <div className="flex items-start gap-2.5 rounded-xl border border-[#E6E2EE] bg-[#FAF8FD] p-4 text-xs text-[#524C63]">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]" />
              <div>
                <div className="font-semibold text-[#181424]">Why we ask for optional attributes</div>
                <p className="mt-1">
                  Many official scholarships (such as AICTE Pragati, UGC Single Girl Child, or state fee schemes)
                  include income or special-category criteria. All fields here are optional, and SheScholar NEVER
                  asks for Aadhaar, OTP, bank account numbers, or UPI PINs.
                </p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-[#181424]">Annual Family Income Range</label>
                <select
                  value={form.incomeRange ?? ''}
                  onChange={(e) => setForm({ ...form, incomeRange: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#E6E2EE] px-3.5 py-2.5 text-sm bg-white"
                >
                  <option value="">Prefer to check manually later</option>
                  <option value="Below 1 Lakh">Below ₹1 Lakh</option>
                  <option value="1 - 2.5 Lakhs">₹1 – ₹2.5 Lakhs</option>
                  <option value="2.5 - 5 Lakhs">₹2.5 – ₹5 Lakhs</option>
                  <option value="5 - 8 Lakhs">₹5 – ₹8 Lakhs</option>
                  <option value="Above 8 Lakhs">Above ₹8 Lakhs</option>
                </select>
                <p className="mt-1 text-xs text-[#524C63]">Used only to estimate means-based scholarship fit.</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-[#181424]">Social Category (Optional)</label>
                <select
                  value={form.category ?? ''}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#E6E2EE] px-3.5 py-2.5 text-sm bg-white"
                >
                  <option value="">Prefer not to specify</option>
                  <option value="General">General</option>
                  <option value="OBC">OBC / BC</option>
                  <option value="SC">SC</option>
                  <option value="ST">ST</option>
                  <option value="EWS">EWS</option>
                  <option value="Minority">Minority</option>
                </select>
                <p className="mt-1 text-xs text-[#524C63]">Used to highlight category-specific government schemes.</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-[#181424]">Disability Status (Optional)</label>
                <select
                  value={form.disability ?? 'None'}
                  onChange={(e) => setForm({ ...form, disability: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#E6E2EE] px-3.5 py-2.5 text-sm bg-white"
                >
                  <option value="None">None</option>
                  <option value="Person with Disability (PwD)">Person with Disability (PwD)</option>
                </select>
                <p className="mt-1 text-xs text-[#524C63]">Matches schemes like AICTE Saksham when applicable.</p>
              </div>
              <div className="flex flex-col justify-center gap-3 pt-2">
                <label className="flex items-center gap-2.5 text-sm text-[#181424]">
                  <input
                    type="checkbox"
                    checked={Boolean(form.singleGirlChild)}
                    onChange={(e) => setForm({ ...form, singleGirlChild: e.target.checked })}
                    className="h-4 w-4 rounded border-[#E6E2EE] accent-[#4A1D6B]"
                  />
                  <span>Single girl child (for UGC scheme relevance)</span>
                </label>
                <label className="flex items-center gap-2.5 text-sm text-[#181424]">
                  <input
                    type="checkbox"
                    checked={Boolean(form.firstGeneration)}
                    onChange={(e) => setForm({ ...form, firstGeneration: e.target.checked })}
                    className="h-4 w-4 rounded border-[#E6E2EE] accent-[#4A1D6B]"
                  />
                  <span>First-generation college learner</span>
                </label>
              </div>
            </div>
          </div>
        )}

        {/* Step 5: Interests */}
        {step === 5 && (
          <div>
            <p className="mb-4 text-sm text-[#524C63]">
              Select areas you want to explore. Our semantic matcher uses these to uncover related fellowships,
              internships, and research opportunities.
            </p>
            <div className="flex flex-wrap gap-2.5">
              {INTEREST_OPTIONS.map((item) => {
                const selected = (form.interests ?? []).includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleArrayItem('interests', item)}
                    aria-pressed={selected}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-sm font-medium transition-settle ${
                      selected
                        ? 'border-[#4A1D6B] bg-[#4A1D6B] text-white'
                        : 'border-[#E6E2EE] bg-white text-[#181424] hover:border-[#4A1D6B]/50'
                    }`}
                  >
                    {selected && <Check className="h-3.5 w-3.5" />}
                    <span>{item}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Step 6: Opportunity Preferences */}
        {step === 6 && (
          <div>
            <p className="mb-4 text-sm text-[#524C63]">
              Which kinds of opportunities are you looking for right now?
            </p>
            <div className="flex flex-wrap gap-2.5">
              {PREFERENCE_OPTIONS.map((item) => {
                const selected = (form.preferences ?? []).includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleArrayItem('preferences', item)}
                    aria-pressed={selected}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-sm font-medium transition-settle ${
                      selected
                        ? 'border-[#4A1D6B] bg-[#4A1D6B] text-white'
                        : 'border-[#E6E2EE] bg-white text-[#181424] hover:border-[#4A1D6B]/50'
                    }`}
                  >
                    {selected && <Check className="h-3.5 w-3.5" />}
                    <span>{item}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Navigation Controls */}
        <div className="mt-8 flex items-center justify-between border-t border-[#E6E2EE] pt-5">
          <button
            type="button"
            disabled={step === 1}
            onClick={() => setStep((s) => Math.max(1, s - 1))}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E6E2EE] px-4 py-2 text-sm font-medium text-[#181424] transition-settle hover:bg-[#FAF9FC] disabled:opacity-40"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back</span>
          </button>

          <div className="flex items-center gap-2.5">
            {(step === 3 || step === 4) && (
              <button
                type="button"
                onClick={() => setStep((s) => s + 1)}
                className="rounded-lg px-3.5 py-2 text-sm font-medium text-[#524C63] hover:text-[#181424]"
              >
                Skip for now
              </button>
            )}
            {step < 6 ? (
              <button
                type="button"
                onClick={() => setStep((s) => Math.min(6, s + 1))}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#4A1D6B] px-5 py-2 text-sm font-semibold text-white transition-settle hover:bg-[#381453]"
              >
                <span>Continue</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                disabled={saving}
                onClick={handleFinish}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#4A1D6B] px-5 py-2 text-sm font-semibold text-white transition-settle hover:bg-[#381453] disabled:opacity-60"
              >
                <span>{saving ? 'Building your matches...' : 'See My Opportunities'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

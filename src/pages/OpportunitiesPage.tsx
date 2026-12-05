import { useEffect, useState } from 'react';
import { Mic, MicOff, Search, SlidersHorizontal, X } from 'lucide-react';
import type {
  LanguageCode,
  Opportunity,
  RecommendationScore,
} from '../types/sheScholar';
import { api } from '../services/api';
import { OpportunityCard } from '../components/OpportunityCard';
import { EmptyState, ErrorBanner, OpportunityGridSkeleton } from '../components/Skeletons';

interface OpportunitiesPageProps {
  language: LanguageCode;
  initialQuery?: string;
  initialType?: string;
  onViewOpportunity: (id: string) => void;
  onToggleSave: (id: string, currentlySaved: boolean) => Promise<void>;
}

const TYPE_OPTIONS = [
  'All',
  'Scholarship',
  'Internship',
  'Fellowship',
  'Competition',
  'Hackathon',
  'Women in Tech',
  'Certification',
  'Training',
  'Grant',
];

const FIELD_OPTIONS = [
  'All',
  'Artificial Intelligence',
  'Computer Science',
  'Data Science',
  'Electronics',
  'Design',
  'Research',
  'Entrepreneurship',
  'Cybersecurity',
];

const ELIGIBILITY_OPTIONS = ['All', 'Women only', 'Open to all', 'Undergraduate', 'Postgraduate'];
const LOCATION_OPTIONS = ['All', 'India', 'Andhra Pradesh', 'Telangana', 'Remote'];
const DEADLINE_OPTIONS = [
  { value: 'All', label: 'Any deadline' },
  { value: 'closing_today', label: 'Closing today' },
  { value: 'closing_week', label: 'Closing this week' },
  { value: 'closing_month', label: 'Closing this month' },
  { value: 'later', label: 'Later (30+ days)' },
];
const VERIFICATION_OPTIONS = ['All', 'Verified official', 'Verified organization'];

export function OpportunitiesPage({
  language,
  initialQuery = '',
  initialType = 'All',
  onViewOpportunity,
  onToggleSave,
}: OpportunitiesPageProps) {
  const [query, setQuery] = useState(initialQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery);
  const [type, setType] = useState(initialType);
  const [field, setField] = useState('All');
  const [eligibility, setEligibility] = useState('All');
  const [location, setLocation] = useState('All');
  const [deadline, setDeadline] = useState('All');
  const [verification, setVerification] = useState('All');
  const [page, setPage] = useState(1);

  const [items, setItems] = useState<
    Array<{
      opportunity: Opportunity;
      eligibility: RecommendationScore['eligibility'];
      deadlineInfo: RecommendationScore['deadlineInfo'];
      isSaved: boolean;
    }>
  >([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Voice search state
  const [listening, setListening] = useState(false);
  const [voiceSummary, setVoiceSummary] = useState<string[]>([]);
  const [voiceFallbackOpen, setVoiceFallbackOpen] = useState(false);
  const [voiceSampleText, setVoiceSampleText] = useState(
    'I am a third year AI and ML student from Andhra Pradesh. Show me scholarships for girls.'
  );

  useEffect(() => {
    setQuery(initialQuery);
    setDebouncedQuery(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    setType(initialType);
  }, [initialType]);

  // Debounce search query (300ms)
  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedQuery(query);
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [query]);

  async function fetchOpportunities() {
    setLoading(true);
    setError('');
    try {
      const res = await api.listOpportunities({
        q: debouncedQuery,
        type,
        field,
        eligibility,
        location,
        deadline,
        verification,
        page,
        limit: 20,
      });
      setItems(res.items);
      setTotal(res.total);
      setTotalPages(res.totalPages);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong while loading opportunities.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void fetchOpportunities();
  }, [debouncedQuery, type, field, eligibility, location, deadline, verification, page]);

  async function applyVoiceTranscript(transcript: string) {
    try {
      const res = await api.parseVoiceIntent(transcript);
      const { intent } = res;
      if (intent.type) setType(intent.type);
      if (intent.gender === 'Female') setEligibility('Women only');
      if (intent.state) setLocation(intent.state);
      if (intent.branch) setField(intent.branch.includes('AI') ? 'Artificial Intelligence' : intent.branch);
      if (intent.query) setQuery(intent.query);
      setVoiceSummary(intent.extractedSummary);
      setPage(1);
    } catch {
      setQuery(transcript);
    }
  }

  function handleVoiceSearch() {
    const win = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
      };
    };

    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      setVoiceFallbackOpen((o) => !o);
      return;
    }

    try {
      const recognition = new SpeechRec();
      recognition.lang = language === 'te' ? 'te-IN' : language === 'hi' ? 'hi-IN' : 'en-IN';
      recognition.interimResults = false;
      setListening(true);
      recognition.onresult = (event) => {
        const transcript = event.results[0]?.[0]?.transcript ?? '';
        if (transcript) {
          void applyVoiceTranscript(transcript);
        }
      };
      recognition.onerror = () => {
        setListening(false);
        setVoiceFallbackOpen(true);
      };
      recognition.onend = () => setListening(false);
      recognition.start();
    } catch {
      setListening(false);
      setVoiceFallbackOpen(true);
    }
  }

  function clearFilters() {
    setQuery('');
    setDebouncedQuery('');
    setType('All');
    setField('All');
    setEligibility('All');
    setLocation('All');
    setDeadline('All');
    setVerification('All');
    setVoiceSummary([]);
    setPage(1);
  }

  async function handleLocalToggleSave(id: string, currentlySaved: boolean) {
    await onToggleSave(id, currentlySaved);
    setItems((prev) =>
      prev.map((item) => (item.opportunity.id === id ? { ...item, isSaved: !currentlySaved } : item))
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 pb-24 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#181424] sm:text-3xl">
            Explore Verified Opportunities
          </h1>
          <p className="mt-1 text-sm text-[#524C63]">
            Search by skill, branch, organization, or natural voice intent. All demo listings are marked clearly.
          </p>
        </div>
        <span className="font-mono text-xs tabular-nums text-[#524C63]">
          {total} verified listing{total === 1 ? '' : 's'}
        </span>
      </div>

      {/* Global Search + Voice Input Bar */}
      <div className="mt-6 rounded-2xl border border-[#E6E2EE] bg-white p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#524C63]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder='Search e.g. "AI internship", "AICTE", "Andhra Pradesh", "research"...'
              aria-label="Search opportunities"
              className="w-full rounded-lg border border-[#E6E2EE] bg-[#FAF9FC] py-2.5 pl-10 pr-4 text-sm text-[#181424] focus:border-[#4A1D6B] focus:bg-white focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={handleVoiceSearch}
            className={`inline-flex items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition-settle whitespace-nowrap shrink-0 ${
              listening
                ? 'border-[#C84B61] bg-[#FDF2F4] text-[#C84B61]'
                : 'border-[#E6E2EE] bg-white text-[#181424] hover:border-[#4A1D6B]'
            }`}
          >
            {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4 text-[#4A1D6B]" />}
            <span>{listening ? 'Listening...' : 'Voice Search'}</span>
          </button>
          <button
            type="button"
            onClick={() => setVoiceFallbackOpen((o) => !o)}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#E6E2EE] px-3.5 py-2.5 text-xs font-medium text-[#524C63] hover:text-[#181424] whitespace-nowrap shrink-0"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Voice Phrase Tester</span>
          </button>
        </div>

        {/* Voice NLP Intent Tester / Fallback */}
        {voiceFallbackOpen && (
          <div className="mt-3 rounded-xl border border-[#E6E2EE] bg-[#FAF8FD] p-3.5">
            <div className="flex items-center justify-between text-xs font-semibold text-[#4A1D6B]">
              <span>Natural Language Voice Intent Extraction</span>
              <button type="button" onClick={() => setVoiceFallbackOpen(false)} className="text-[#524C63]">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-2 flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                value={voiceSampleText}
                onChange={(e) => setVoiceSampleText(e.target.value)}
                className="flex-1 rounded-lg border border-[#E6E2EE] bg-white px-3 py-2 text-xs text-[#181424]"
              />
              <button
                type="button"
                onClick={() => void applyVoiceTranscript(voiceSampleText)}
                className="rounded-lg bg-[#4A1D6B] px-4 py-2 text-xs font-semibold text-white whitespace-nowrap"
              >
                Extract &amp; Filter
              </button>
            </div>
          </div>
        )}

        {voiceSummary.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-[#4A1D6B]">
            <span className="font-semibold">Understood from voice:</span>
            <span>{voiceSummary.join(' · ')}</span>
          </div>
        )}

        {/* Filter Controls */}
        <div className="mt-4 grid gap-3 border-t border-[#E6E2EE] pt-4 sm:grid-cols-3 lg:grid-cols-6">
          <select
            aria-label="Filter by opportunity type"
            value={type}
            onChange={(e) => {
              setType(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-[#E6E2EE] bg-white px-3 py-2 text-xs font-medium text-[#181424]"
          >
            {TYPE_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt === 'All' ? 'All Types' : opt}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by field"
            value={field}
            onChange={(e) => {
              setField(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-[#E6E2EE] bg-white px-3 py-2 text-xs font-medium text-[#181424]"
          >
            {FIELD_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt === 'All' ? 'All Fields' : opt}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by eligibility"
            value={eligibility}
            onChange={(e) => {
              setEligibility(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-[#E6E2EE] bg-white px-3 py-2 text-xs font-medium text-[#181424]"
          >
            {ELIGIBILITY_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt === 'All' ? 'Any Eligibility' : opt}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by location"
            value={location}
            onChange={(e) => {
              setLocation(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-[#E6E2EE] bg-white px-3 py-2 text-xs font-medium text-[#181424]"
          >
            {LOCATION_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt === 'All' ? 'Any Location' : opt}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by deadline"
            value={deadline}
            onChange={(e) => {
              setDeadline(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-[#E6E2EE] bg-white px-3 py-2 text-xs font-medium text-[#181424]"
          >
            {DEADLINE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <div className="flex gap-2">
            <select
              aria-label="Filter by verification"
              value={verification}
              onChange={(e) => {
                setVerification(e.target.value);
                setPage(1);
              }}
              className="flex-1 rounded-lg border border-[#E6E2EE] bg-white px-3 py-2 text-xs font-medium text-[#181424]"
            >
              {VERIFICATION_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt === 'All' ? 'All Verified' : opt}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={clearFilters}
              className="rounded-lg border border-[#E6E2EE] px-2.5 py-2 text-xs font-medium text-[#524C63] hover:text-[#181424]"
            >
              Reset
            </button>
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="mt-6">
        {loading ? (
          <OpportunityGridSkeleton count={6} />
        ) : error ? (
          <ErrorBanner message={error} onRetry={fetchOpportunities} />
        ) : items.length === 0 ? (
          <EmptyState
            title="No matching verified opportunities found"
            description="Try broadening your branch, deadline, or location filters to see more programs."
            actionLabel="Reset Filters"
            onAction={clearFilters}
          />
        ) : (
          <>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((item) => (
                <OpportunityCard
                  key={item.opportunity.id}
                  opportunity={item.opportunity}
                  matchLabel={
                    item.eligibility.classification === 'MATCH'
                      ? 'Strong profile match'
                      : item.eligibility.classification === 'PARTIAL_MATCH'
                      ? 'Potential match'
                      : 'Check eligibility'
                  }
                  reasons={item.eligibility.checks
                    .filter((c) => c.status === 'met')
                    .map((c) => c.detail)
                    .slice(0, 3)}
                  cautions={item.eligibility.missingConditions.slice(0, 1)}
                  deadlineInfo={item.deadlineInfo}
                  isSaved={item.isSaved}
                  language={language}
                  onViewDetails={onViewOpportunity}
                  onToggleSave={handleLocalToggleSave}
                />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="mt-8 flex items-center justify-center gap-3">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="rounded-lg border border-[#E6E2EE] bg-white px-4 py-2 text-xs font-medium text-[#181424] disabled:opacity-40"
                >
                  Previous
                </button>
                <span className="font-mono text-xs tabular-nums text-[#524C63]">
                  Page {page} of {totalPages}
                </span>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="rounded-lg border border-[#E6E2EE] bg-white px-4 py-2 text-xs font-medium text-[#181424] disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

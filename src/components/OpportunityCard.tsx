import { Bookmark, Check, Clock, ShieldCheck, AlertTriangle } from 'lucide-react';
import type {
  DeadlineStatus,
  LanguageCode,
  MatchLabel,
  Opportunity,
  VerificationStatus,
} from '../types/sheScholar';
import { translate } from '../lib/i18n';

interface OpportunityCardProps {
  opportunity: Opportunity;
  matchLabel?: MatchLabel;
  reasons?: string[];
  cautions?: string[];
  deadlineInfo: {
    daysRemaining: number | null;
    status: DeadlineStatus;
    label: string;
  };
  isSaved: boolean;
  language: LanguageCode;
  onViewDetails: (id: string) => void;
  onToggleSave: (id: string, currentlySaved: boolean) => void;
}

function formatVerificationText(status: VerificationStatus): string {
  switch (status) {
    case 'VERIFIED_OFFICIAL':
      return 'Verified Official Source';
    case 'VERIFIED_ORGANIZATION':
      return 'Verified Organization';
    case 'PENDING_VERIFICATION':
      return 'Pending Verification';
    case 'EXPIRED':
      return 'Expired';
    case 'NEEDS_UPDATE':
      return 'Needs Update';
  }
}

export function OpportunityCard({
  opportunity,
  matchLabel,
  reasons,
  cautions,
  deadlineInfo,
  isSaved,
  language,
  onViewDetails,
  onToggleSave,
}: OpportunityCardProps) {
  const urgencyColor =
    deadlineInfo.status === 'approaching'
      ? 'text-[#B91C1C]'
      : deadlineInfo.status === 'closing_soon'
      ? 'text-[#B45309]'
      : deadlineInfo.status === 'closed'
      ? 'text-[#475569]'
      : 'text-[#15803D]';

  const matchTone =
    matchLabel === 'Strong profile match'
      ? 'text-[#15803D]'
      : matchLabel === 'Good profile match'
      ? 'text-[#4A1D6B]'
      : 'text-[#524C63]';

  return (
    <article className="flex flex-col justify-between rounded-xl border border-[#E6E2EE] bg-white p-5 transition-settle hover:border-[#4A1D6B]/40">
      <div>
        {/* Clean unboxed typographic metadata line (Zero-Pill Discipline) */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#524C63]">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-medium text-[#4A1D6B]">{opportunity.type}</span>
            <span aria-hidden="true">·</span>
            <span>{opportunity.locationType}</span>
            {opportunity.gender === 'Female' && (
              <>
                <span aria-hidden="true">·</span>
                <span>Women-focused</span>
              </>
            )}
            {opportunity.isDemoData && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono text-[11px] font-medium text-[#524C63]">DEMO DATA</span>
              </>
            )}
          </div>
          <span className="inline-flex items-center gap-1 font-medium text-[#15803D]">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
            {formatVerificationText(opportunity.verificationStatus)}
          </span>
        </div>

        {/* Title & Organization */}
        <h3 className="mt-2.5 font-display text-lg font-semibold leading-snug text-[#181424]">
          <button
            type="button"
            onClick={() => onViewDetails(opportunity.id)}
            className="text-left transition-settle hover:text-[#4A1D6B] focus-visible:outline-2 focus-visible:outline-[#4A1D6B]"
          >
            {opportunity.title}
          </button>
        </h3>
        <p className="mt-1 text-sm text-[#524C63]">{opportunity.organization}</p>

        {/* Match indicator + Deadline */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-y border-[#E6E2EE] py-2.5 text-xs">
          {matchLabel ? (
            <span className={`font-semibold ${matchTone}`}>{matchLabel}</span>
          ) : (
            <span className="font-medium text-[#524C63]">Open Opportunity</span>
          )}
          <div className={`inline-flex items-center gap-1.5 font-mono tabular-nums font-medium ${urgencyColor}`}>
            <Clock className="h-3.5 w-3.5 shrink-0" />
            <span>{opportunity.deadline}</span>
            <span aria-hidden="true">·</span>
            <span>{deadlineInfo.label}</span>
          </div>
        </div>

        {/* Explainable reasons */}
        {reasons && reasons.length > 0 && (
          <div className="mt-3.5">
            <div className="text-xs font-medium text-[#181424]">Why you&apos;re seeing this:</div>
            <ul className="mt-1.5 space-y-1 text-xs text-[#524C63]">
              {reasons.slice(0, 3).map((r) => (
                <li key={r} className="flex items-start gap-1.5">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#15803D]" />
                  <span>{r}</span>
                </li>
              ))}
              {cautions && cautions.length > 0 && (
                <li className="flex items-start gap-1.5 text-[#B45309]">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>{cautions[0]}</span>
                </li>
              )}
            </ul>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="mt-5 flex items-center justify-between gap-3 pt-1">
        <button
          type="button"
          onClick={() => onViewDetails(opportunity.id)}
          className="flex-1 rounded-lg bg-[#4A1D6B] px-4 py-2 text-center text-sm font-medium text-white transition-settle hover:bg-[#381453] focus-visible:outline-2 focus-visible:outline-[#4A1D6B] whitespace-nowrap"
        >
          {translate(language, 'common.viewDetails')}
        </button>
        <button
          type="button"
          onClick={() => onToggleSave(opportunity.id, isSaved)}
          aria-pressed={isSaved}
          className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-3.5 py-2 text-sm font-medium transition-settle whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#4A1D6B] ${
            isSaved
              ? 'border-[#4A1D6B] bg-[#F3EEF9] text-[#4A1D6B]'
              : 'border-[#E6E2EE] bg-white text-[#181424] hover:border-[#4A1D6B]/50'
          }`}
        >
          <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
          <span>{isSaved ? translate(language, 'common.saved') : translate(language, 'common.save')}</span>
        </button>
      </div>
    </article>
  );
}

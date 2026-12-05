import { ExternalLink, ShieldAlert, X } from 'lucide-react';
import type { LanguageCode } from '../types/sheScholar';
import { translate } from '../lib/i18n';

interface OfficialSourceModalProps {
  url: string | null;
  organization: string;
  language: LanguageCode;
  onClose: () => void;
}

export function OfficialSourceModal({ url, organization, language, onClose }: OfficialSourceModalProps) {
  if (!url) return null;

  let domain = url;
  try {
    domain = new URL(url).hostname;
  } catch {
    domain = url;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#181424]/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="leaving-modal-title"
    >
      <div className="w-full max-w-md rounded-xl border border-[#E6E2EE] bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#FDF2F4] text-[#C84B61]">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <h2 id="leaving-modal-title" className="font-display text-lg font-semibold text-[#181424]">
              {translate(language, 'safety.leavingTitle')}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close safety notice"
            className="rounded-lg p-1.5 text-[#524C63] transition-settle hover:bg-[#F3EEF9] hover:text-[#181424] focus-visible:outline-2 focus-visible:outline-[#4A1D6B]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-3 text-sm text-[#524C63]">
          <p>
            You are leaving SheScholar to visit an external website associated with{' '}
            <span className="font-medium text-[#181424]">{organization}</span>.
          </p>

          <div className="rounded-lg border border-[#E6E2EE] bg-[#FAF9FC] p-3">
            <div className="text-xs font-medium text-[#524C63]">Destination Website</div>
            <div className="mt-1 font-mono text-sm font-medium text-[#4A1D6B] break-all">{domain}</div>
            <div className="mt-1 text-xs text-[#524C63] break-all">{url}</div>
          </div>

          <p className="font-medium text-[#181424]">{translate(language, 'safety.leavingWarning')}</p>
          <p className="text-xs text-[#524C63]">{translate(language, 'safety.notice')}</p>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[#E6E2EE] px-4 py-2.5 text-sm font-medium text-[#181424] transition-settle hover:bg-[#FAF9FC] whitespace-nowrap shrink-0"
          >
            Cancel
          </button>
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onClose}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#4A1D6B] px-4 py-2.5 text-sm font-medium text-white transition-settle hover:bg-[#381453] whitespace-nowrap shrink-0"
          >
            {translate(language, 'safety.continue')}
            <ExternalLink className="h-4 w-4" />
          </a>
        </div>
      </div>
    </div>
  );
}

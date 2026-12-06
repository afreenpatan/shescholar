import { useState } from 'react';
import { GraduationCap } from 'lucide-react';

interface IllustrationFrameProps {
  src: string;
  alt: string;
  fallbackTitle?: string;
  className?: string;
  imgClassName?: string;
}

export function IllustrationFrame({
  src,
  alt,
  fallbackTitle = 'SheScholar Student Illustration',
  className = '',
  imgClassName = '',
}: IllustrationFrameProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#F3EEF9] via-[#FAF9FC] to-[#FDF2F4] p-6 text-center ${className}`}
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-[#4A1D6B] border border-[#E6E2EE]">
          <GraduationCap className="h-6 w-6" />
        </div>
        <p className="mt-3 font-display text-sm font-semibold text-[#181424]">{fallbackTitle}</p>
      </div>
    );
  }

  return (
    <div className={`overflow-hidden bg-[#FAF9FC] ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`h-full w-full object-cover ${imgClassName}`}
      />
    </div>
  );
}

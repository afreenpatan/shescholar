interface BrandMarkProps {
  className?: string;
}

/**
 * Abstract SheScholar logo combining an open book, an upward path, and a subtle spark.
 * Designed to communicate education + opportunity + growth without clichés.
 */
export function BrandMark({ className = 'w-8 h-8' }: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="64" height="64" rx="14" fill="#4A1D6B" />
      <path
        d="M14 44C14 41.7909 15.7909 40 18 40H29V22H18C15.7909 22 14 23.7909 14 26V44Z"
        stroke="#FAF9FC"
        strokeWidth="2.75"
        strokeLinejoin="round"
      />
      <path
        d="M50 44C50 41.7909 48.2091 40 46 40H35V22H46C48.2091 22 50 23.7909 50 26V44Z"
        stroke="#FAF9FC"
        strokeWidth="2.75"
        strokeLinejoin="round"
      />
      <path
        d="M26 35L32 23L38 35"
        stroke="#F4A3B1"
        strokeWidth="2.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M32 13L33.4 16.6L37 18L33.4 19.4L32 23L30.6 19.4L27 18L30.6 16.6L32 13Z"
        fill="#F4A3B1"
      />
    </svg>
  );
}

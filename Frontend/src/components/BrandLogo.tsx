interface BrandLogoProps {
  className?: string;
}

/**
 * Custom ResumePulse brand mark combining a resume document silhouette
 * with an active ECG pulse line.
 */
export function BrandLogo({ className = 'h-9 w-9' }: BrandLogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id="rp-brand-bg"
          x1="4"
          y1="4"
          x2="60"
          y2="60"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#4338CA" />
          <stop offset="55%" stopColor="#4F46E5" />
          <stop offset="100%" stopColor="#7C3AED" />
        </linearGradient>
        <linearGradient
          id="rp-pulse-stroke"
          x1="14"
          y1="38"
          x2="50"
          y2="38"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#4F46E5" />
          <stop offset="50%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>
      </defs>

      {/* Squircle badge */}
      <rect x="2" y="2" width="60" height="60" rx="16" fill="url(#rp-brand-bg)" />

      {/* Crisp resume sheet with folded corner */}
      <path
        d="M20 13h15l10 10v24a4 4 0 0 1-4 4H20a4 4 0 0 1-4-4V17a4 4 0 0 1 4-4Z"
        fill="#FFFFFF"
      />
      <path d="M35 13v7.5a2.5 2.5 0 0 0 2.5 2.5H45L35 13Z" fill="#C7D2FE" />

      {/* Top resume header lines */}
      <rect x="21" y="21" width="9" height="3" rx="1.5" fill="#4F46E5" />
      <rect x="21" y="27" width="18" height="2.5" rx="1.25" fill="#C7D2FE" />

      {/* Active Pulse / Heartbeat Wave across the resume */}
      <path
        d="M16 39h7.5l3.2-7.5 4.3 12.5 3.6-8.5 2.4 3.5H48"
        stroke="url(#rp-pulse-stroke)"
        strokeWidth="3.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Emerald pulse node */}
      <circle cx="48" cy="39" r="3.2" fill="#10B981" stroke="#FFFFFF" strokeWidth="1.5" />
    </svg>
  );
}

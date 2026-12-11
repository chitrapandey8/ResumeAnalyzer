import { useTheme } from '../context/ThemeContext';
import { getScoreTier } from '../lib/format';

interface MatchScoreRingProps {
  score: number;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
}

const SIZE_MAP = {
  sm: { box: 52, stroke: 5, textClass: 'text-xs font-bold' },
  md: { box: 84, stroke: 7, textClass: 'text-xl font-bold' },
  lg: { box: 124, stroke: 9, textClass: 'text-3xl font-extrabold' },
};

export function MatchScoreRing({
  score,
  size = 'md',
  showLabel = false,
}: MatchScoreRingProps) {
  const { isDark } = useTheme();
  const clamped = Math.max(0, Math.min(100, Math.round(score || 0)));
  const tier = getScoreTier(clamped);
  const { box, stroke, textClass } = SIZE_MAP[size];
  const radius = (box - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (clamped / 100) * circumference;

  return (
    <div className="inline-flex flex-col items-center gap-1.5">
      <div
        className="relative inline-flex items-center justify-center"
        style={{ width: box, height: box }}
      >
        <svg width={box} height={box} className="-rotate-90">
          <circle
            cx={box / 2}
            cy={box / 2}
            r={radius}
            fill="transparent"
            stroke={isDark ? '#1e293b' : tier.track}
            strokeWidth={stroke}
          />
          <circle
            cx={box / 2}
            cy={box / 2}
            r={radius}
            fill="transparent"
            stroke={tier.stroke}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            className="transition-all duration-700 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className={`font-display tabular-nums text-slate-900 dark:text-slate-100 ${textClass}`}
          >
            {clamped}%
          </span>
        </div>
      </div>
      {showLabel && (
        <span
          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${tier.badgeBg}`}
        >
          {tier.label}
        </span>
      )}
    </div>
  );
}

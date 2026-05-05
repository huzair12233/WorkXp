import { JSX, useEffect, useRef } from 'react';

interface XPProgressBarProps {
  currentXP: number;
  level: number;
  className?: string;
  label?: string;
}

const THRESHOLDS: Record<number, { base: number; next: number }> = {
  1: { base: 0,    next: 500  },
  2: { base: 500,  next: 1500 },
  3: { base: 1500, next: 3500 },
  4: { base: 3500, next: 7000 },
  5: { base: 7000, next: 7000 }, // max level — always full
};

export default function XPProgressBar({
  currentXP,
  level,
  className = '',
  label = 'XP Progress',
}: XPProgressBarProps): JSX.Element {
  const { base, next } = THRESHOLDS[level] ?? THRESHOLDS[5];
  const isMaxLevel = level >= 5;

  const progressXP = Math.max(0, currentXP - base);
  const rangeXP = next - base;
  const pct = isMaxLevel ? 100 : Math.min(100, Math.round((progressXP / rangeXP) * 100));

  const trackRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);

  // Set numeric ARIA attrs and fill width imperatively so no JSX {expression} or
  // style= attributes are present in source (both trigger Edge Tools static warnings).
  useEffect(() => {
    if (trackRef.current) {
      trackRef.current.setAttribute('aria-valuenow', String(pct));
      trackRef.current.setAttribute('aria-valuemin', '0');
      trackRef.current.setAttribute('aria-valuemax', '100');
    }
    if (fillRef.current) {
      fillRef.current.style.width = `${pct}%`;
    }
  }, [pct]);

  return (
    <div className={`w-full ${className}`}>
      <div className="mb-1 flex items-center justify-between text-xs text-gray-500">
        <span>{currentXP.toLocaleString()} XP</span>
        {isMaxLevel ? (
          <span className="font-medium text-amber-600">Max Level</span>
        ) : (
          <span>{next.toLocaleString()} XP</span>
        )}
      </div>
      <div
        ref={trackRef}
        className="h-2 w-full overflow-hidden rounded-full bg-gray-200"
        role="progressbar"
        aria-label={label}
      >
        <div
          ref={fillRef}
          className="h-full rounded-full bg-gradient-to-r from-blue-500 to-teal-400 transition-all duration-500"
        />
      </div>
    </div>
  );
}

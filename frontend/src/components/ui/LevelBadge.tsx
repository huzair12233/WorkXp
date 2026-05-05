import { JSX } from 'react';

interface LevelBadgeProps {
  level: 1 | 2 | 3 | 4 | 5;
  className?: string;
}

const LEVEL_STYLES: Record<number, string> = {
  1: 'bg-gray-100 text-gray-700 ring-gray-300',
  2: 'bg-blue-100 text-blue-700 ring-blue-300',
  3: 'bg-teal-100 text-teal-700 ring-teal-300',
  4: 'bg-purple-100 text-purple-700 ring-purple-300',
  5: 'bg-amber-100 text-amber-700 ring-amber-300',
};

export default function LevelBadge({ level, className = '' }: LevelBadgeProps): JSX.Element {
  return (
    <span
      className={`inline-flex items-center justify-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${LEVEL_STYLES[level]} ${className}`}
    >
      Lv.{level}
    </span>
  );
}

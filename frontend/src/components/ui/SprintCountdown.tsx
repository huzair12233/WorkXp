'use client';

import { useEffect, useState, JSX } from 'react';

interface SprintCountdownProps {
  endDate: string; // ISO date string
  className?: string;
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  expired: boolean;
}

function calcTimeLeft(endDate: string): TimeLeft {
  const diff = new Date(endDate).getTime() - Date.now();

  if (diff <= 0) return { days: 0, hours: 0, minutes: 0, expired: true };

  const totalMinutes = Math.floor(diff / 1000 / 60);
  const days = Math.floor(totalMinutes / 60 / 24);
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;

  return { days, hours, minutes, expired: false };
}

export default function SprintCountdown({
  endDate,
  className = '',
}: SprintCountdownProps): JSX.Element {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() => calcTimeLeft(endDate));

  useEffect(() => {
    const id = setInterval(() => setTimeLeft(calcTimeLeft(endDate)), 60_000);
    return () => clearInterval(id);
  }, [endDate]);

  if (timeLeft.expired) {
    return (
      <span className={`text-sm font-medium text-red-500 ${className}`}>Sprint ended</span>
    );
  }

  const parts: string[] = [];
  if (timeLeft.days > 0) parts.push(`${timeLeft.days}d`);
  if (timeLeft.hours > 0) parts.push(`${timeLeft.hours}h`);
  parts.push(`${timeLeft.minutes}m`);

  return (
    <span className={`text-sm font-medium text-gray-700 ${className}`}>
      Sprint ends in{' '}
      <span className="font-semibold text-teal-600">{parts.join(' ')}</span>
    </span>
  );
}

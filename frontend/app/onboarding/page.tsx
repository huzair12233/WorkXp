'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useAuth } from '@clerk/nextjs';
import {
  Track,
  Question,
  getQuestionsForTrack,
  calculateLevel,
} from '@/data/assessmentQuestions';
import { createApiClient } from '@/lib/api';

// ── Track meta ────────────────────────────────────────────────────────────────

const TRACKS: { value: Track; label: string; description: string; icon: string }[] = [
  {
    value: 'SoftwareDev',
    label: 'Software Development',
    description: 'Build features, APIs, and systems end-to-end',
    icon: '💻',
  },
  {
    value: 'UIUXDesign',
    label: 'UI / UX Design',
    description: 'Craft intuitive, beautiful user experiences',
    icon: '🎨',
  },
  {
    value: 'DataAnalysis',
    label: 'Data Analysis',
    description: 'Turn raw data into actionable insights',
    icon: '📊',
  },
  {
    value: 'ProductManagement',
    label: 'Product Management',
    description: 'Define direction, priorities, and roadmaps',
    icon: '🗺️',
  },
];

const LEVEL_META: Record<number, { label: string; color: string; description: string }> = {
  1: { label: 'Novice', color: 'text-slate-400', description: 'Just getting started — great time to learn the fundamentals.' },
  2: { label: 'Apprentice', color: 'text-blue-400', description: 'You know the basics. Time to build real things.' },
  3: { label: 'Practitioner', color: 'text-teal-400', description: 'Solid foundation. Ready for complex challenges.' },
  4: { label: 'Expert', color: 'text-purple-400', description: 'Deep expertise. You can lead and mentor others.' },
  5: { label: 'Master', color: 'text-amber-400', description: 'Elite level. You set the standard for the team.' },
};

// ── Layout wrapper ────────────────────────────────────────────────────────────

function AuthCard({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white tracking-tight">
            Work<span className="text-indigo-400">XP</span>
          </h1>
          <p className="text-slate-400 text-sm mt-1">Gamified learning for student dev teams</p>
        </div>
        <div className="bg-slate-800 border border-slate-700 rounded-2xl shadow-xl p-8">
          {children}
        </div>
      </div>
    </div>
  );
}

// ── Component ─────────────────────────────────────────────────────────────────

type Step = 'track' | 'assessment' | 'result';

export default function OnboardingPage() {
  const router = useRouter();
  const { user } = useUser();
  const { getToken } = useAuth();

  const [step, setStep] = useState<Step>('track');
  const [selectedTrack, setSelectedTrack] = useState<Track | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [level, setLevel] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleTrackSelect(track: Track) {
    setSelectedTrack(track);
    setQuestions(getQuestionsForTrack(track));
    setCurrentQ(0);
    setAnswers([]);
    setSelectedOption(null);
    setStep('assessment');
  }

  function handleOptionSelect(idx: number) {
    setSelectedOption(idx);
  }

  function handleNext() {
    if (selectedOption === null) return;
    const newAnswers = [...answers, selectedOption];

    if (currentQ + 1 < questions.length) {
      setAnswers(newAnswers);
      setCurrentQ(currentQ + 1);
      setSelectedOption(null);
    } else {
      const correct = newAnswers.filter(
        (ans, i) => ans === questions[i].correctIndex
      ).length;
      const computedLevel = calculateLevel(correct);
      setAnswers(newAnswers);
      setLevel(computedLevel);
      setStep('result');
    }
  }

  async function handleFinish() {
    if (!user || !selectedTrack || level === null) return;
    setSubmitting(true);
    setError(null);

    try {
      const token = await getToken();
      if (!token) throw new Error('Not authenticated');

      const api = createApiClient(token);
      await api.post('/api/v1/auth/register', {
        clerkUserId: user.id,
        email: user.primaryEmailAddress?.emailAddress ?? '',
        name: user.fullName ?? user.username ?? 'Anonymous',
        track: selectedTrack,
        level,
      });

      router.push('/dashboard' as never);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Registration failed. Please try again.');
      setSubmitting(false);
    }
  }

  return (
    <AuthCard>
      {step === 'track' && <TrackStep onSelect={handleTrackSelect} />}
      {step === 'assessment' && selectedTrack !== null && (
        <AssessmentStep
          questions={questions}
          currentQ={currentQ}
          selectedOption={selectedOption}
          onSelect={handleOptionSelect}
          onNext={handleNext}
        />
      )}
      {step === 'result' && level !== null && (
        <ResultStep
          track={selectedTrack!}
          level={level}
          answers={answers}
          questions={questions}
          onFinish={handleFinish}
          submitting={submitting}
          error={error}
        />
      )}
    </AuthCard>
  );
}

// ── Sub-components ────────────────────────────────────────────────────────────

function TrackStep({ onSelect }: { onSelect: (t: Track) => void }) {
  return (
    <div>
      <h2 className="text-xl font-semibold text-white mb-1">Choose your track</h2>
      <p className="text-slate-400 text-sm mb-6">
        Pick the discipline that best fits your role on the team.
      </p>
      <div className="space-y-3">
        {TRACKS.map((t) => (
          <button
            key={t.value}
            type="button"
            onClick={() => onSelect(t.value)}
            className="w-full text-left flex items-start gap-4 p-4 rounded-xl border border-slate-600 hover:border-indigo-500 hover:bg-slate-700/50 transition-colors group"
          >
            <span className="text-2xl mt-0.5">{t.icon}</span>
            <div>
              <p className="font-medium text-white group-hover:text-indigo-300 transition-colors">
                {t.label}
              </p>
              <p className="text-slate-400 text-sm">{t.description}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

function AssessmentStep({
  questions,
  currentQ,
  selectedOption,
  onSelect,
  onNext,
}: {
  questions: Question[];
  currentQ: number;
  selectedOption: number | null;
  onSelect: (idx: number) => void;
  onNext: () => void;
}) {
  const q = questions[currentQ];
  const progress = (currentQ / questions.length) * 100;

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <p className="text-slate-400 text-sm">
          Question {currentQ + 1} of {questions.length}
        </p>
        <p className="text-slate-400 text-sm">{Math.round(progress)}% complete</p>
      </div>

      <progress
        value={Math.round(progress)}
        max={100}
        className="mb-6 h-1.5 w-full overflow-hidden rounded-full [appearance:none] [&::-webkit-progress-bar]:rounded-full [&::-webkit-progress-bar]:bg-slate-700 [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-indigo-500 [&::-moz-progress-bar]:rounded-full [&::-moz-progress-bar]:bg-indigo-500"
      />

      <p className="text-white font-medium text-base mb-5">{q.text}</p>

      <div className="space-y-3 mb-6">
        {q.options.map((opt, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => onSelect(idx)}
            className={[
              'w-full text-left px-4 py-3 rounded-xl border text-sm transition-colors',
              selectedOption === idx
                ? 'border-indigo-500 bg-indigo-500/20 text-white'
                : 'border-slate-600 text-slate-300 hover:border-slate-400 hover:bg-slate-700/40',
            ].join(' ')}
          >
            <span className="font-medium mr-2 text-slate-500">
              {String.fromCharCode(65 + idx)}.
            </span>
            {opt}
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={onNext}
        disabled={selectedOption === null}
        className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-medium transition-colors"
      >
        {currentQ + 1 === questions.length ? 'Finish assessment' : 'Next question'}
      </button>
    </div>
  );
}

function ResultStep({
  track,
  level,
  answers,
  questions,
  onFinish,
  submitting,
  error,
}: {
  track: Track;
  level: number;
  answers: number[];
  questions: Question[];
  onFinish: () => void;
  submitting: boolean;
  error: string | null;
}) {
  const correct = answers.filter((a, i) => a === questions[i].correctIndex).length;
  const meta = LEVEL_META[level];
  const trackLabel = TRACKS.find((t) => t.value === track)?.label ?? track;

  return (
    <div className="text-center">
      <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-slate-700 border-2 border-slate-600 mb-4">
        <span className="text-4xl font-bold text-white">L{level}</span>
      </div>

      <h2 className={`text-2xl font-bold mb-1 ${meta.color}`}>{meta.label}</h2>
      <p className="text-slate-400 text-sm mb-1">{trackLabel}</p>
      <p className="text-slate-300 text-sm mb-6">{meta.description}</p>

      <div className="bg-slate-700/50 rounded-xl p-4 mb-6 text-sm">
        <p className="text-slate-400">
          You answered{' '}
          <span className="text-white font-semibold">{correct} out of {questions.length}</span>{' '}
          questions correctly.
        </p>
      </div>

      {error && <p className="text-red-400 text-sm mb-4">{error}</p>}

      <button
        type="button"
        onClick={onFinish}
        disabled={submitting}
        className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-medium transition-colors"
      >
        {submitting ? 'Setting up your account…' : 'Go to dashboard →'}
      </button>
    </div>
  );
}

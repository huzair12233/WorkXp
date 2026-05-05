'use client';

import { SignUp } from '@clerk/nextjs';

export default function RegisterPage() {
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
          <SignUp
            routing="hash"
            signInUrl="/login"
            fallbackRedirectUrl="/onboarding"
          />
        </div>
      </div>
    </div>
  );
}

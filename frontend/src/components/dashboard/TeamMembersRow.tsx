'use client';

import LevelBadge from '@/components/ui/LevelBadge';

const AVATAR_PALETTE = [
  'bg-teal-100 text-teal-700',
  'bg-blue-100 text-blue-700',
  'bg-purple-100 text-purple-700',
  'bg-amber-100 text-amber-700',
  'bg-rose-100 text-rose-700',
  'bg-indigo-100 text-indigo-700',
];

function avatarColor(name: string): string {
  const idx = name.charCodeAt(0) % AVATAR_PALETTE.length;
  return AVATAR_PALETTE[idx];
}

function initials(name: string): string {
  return name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

const ROLE_LABELS: Record<string, string> = {
  ScrumMaster: 'Scrum Master',
  TechLead: 'Tech Lead',
  Developer: 'Developer',
  JuniorDev: 'Junior Dev',
  ClientLiaison: 'Client Liaison',
};

interface Member {
  userId: string;
  name: string;
  level: number;
  track: string;
  role: string;
}

interface TeamMembersRowProps {
  members: Member[];
  currentUserId: string;
}

export default function TeamMembersRow({ members, currentUserId }: TeamMembersRowProps) {
  if (members.length === 0) {
    return <p className="text-sm text-gray-400">No team members yet.</p>;
  }

  return (
    <div className="flex flex-wrap gap-4">
      {members.map((member) => {
        const isCurrentUser = member.userId === currentUserId;
        return (
          <div key={member.userId} className="flex flex-col items-center gap-1.5 w-20">
            {/* Avatar */}
            <div className="relative">
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-full text-sm font-semibold ${avatarColor(member.name)}`}
              >
                {initials(member.name)}
              </div>
              {/* Online dot — static for now */}
              <span className="absolute bottom-0 right-0 block h-3 w-3 rounded-full border-2 border-white bg-green-400" />
            </div>

            {/* Name */}
            <p className="w-full truncate text-center text-xs font-medium text-gray-800">
              {isCurrentUser ? 'You' : member.name.split(' ')[0]}
            </p>

            {/* Role badge */}
            <span className="rounded-full bg-gray-100 px-2 py-0.5 text-center text-xs text-gray-500 leading-tight">
              {ROLE_LABELS[member.role] ?? member.role}
            </span>

            {/* Level */}
            <LevelBadge level={Math.min(5, Math.max(1, member.level)) as 1 | 2 | 3 | 4 | 5} />
          </div>
        );
      })}
    </div>
  );
}

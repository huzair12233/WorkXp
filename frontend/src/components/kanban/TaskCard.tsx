'use client';

import { Draggable, DraggableProvided, DraggableStateSnapshot } from '@hello-pangea/dnd';

// ── Types ─────────────────────────────────────────────────────────────────────

export interface Task {
  id: string;
  title: string;
  assigneeId: string | null;
  assigneeName: string | null;
  storyPoints: number | null;
  status: string;
}

// ── Column metadata ───────────────────────────────────────────────────────────

export const COLUMNS = [
  { key: 'todo' as const,       label: 'To Do',       status: 'Todo',       color: 'bg-gray-400' },
  { key: 'inProgress' as const, label: 'In Progress', status: 'InProgress', color: 'bg-blue-500' },
  { key: 'inReview' as const,   label: 'In Review',   status: 'InReview',   color: 'bg-amber-500' },
  { key: 'done' as const,       label: 'Done',        status: 'Done',       color: 'bg-green-500' },
] as const;

// ── Helpers ───────────────────────────────────────────────────────────────────

const AVATAR_PALETTE = [
  'bg-teal-100 text-teal-700',
  'bg-blue-100 text-blue-700',
  'bg-purple-100 text-purple-700',
  'bg-amber-100 text-amber-700',
  'bg-rose-100 text-rose-700',
  'bg-indigo-100 text-indigo-700',
];

function avatarColor(name: string) {
  return AVATAR_PALETTE[name.charCodeAt(0) % AVATAR_PALETTE.length];
}

function initials(name: string) {
  return name.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2);
}

function spBadgeColor(pts: number) {
  if (pts <= 3) return 'bg-green-100 text-green-700';
  if (pts <= 8) return 'bg-amber-100 text-amber-700';
  return 'bg-red-100 text-red-700';
}

// ── TaskCard ──────────────────────────────────────────────────────────────────

interface TaskCardProps {
  task: Task;
  index: number;
  onStatusChange: (taskId: string, newStatus: string) => void;
}

function CardContent({
  task,
  provided,
  snapshot,
  onStatusChange,
}: {
  task: Task;
  provided: DraggableProvided;
  snapshot: DraggableStateSnapshot;
  onStatusChange: (taskId: string, newStatus: string) => void;
}) {
  const otherColumns = COLUMNS.filter((c) => c.status !== task.status);

  return (
    <div
      ref={provided.innerRef}
      {...provided.draggableProps}
      {...provided.dragHandleProps}
      className={[
        'group relative rounded-lg border bg-white p-3 select-none transition-shadow',
        snapshot.isDragging
          ? 'shadow-lg ring-2 ring-indigo-300 rotate-1'
          : 'shadow-sm hover:shadow-md',
      ].join(' ')}
    >
      {/* Title */}
      <p className="text-sm font-medium text-gray-900 leading-snug pr-1">{task.title}</p>

      {/* Footer: assignee + story points */}
      <div className="mt-2.5 flex items-center justify-between gap-2">
        <div>
          {task.assigneeName ? (
            <div
              title={task.assigneeName}
              className={`flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-semibold ${avatarColor(task.assigneeName)}`}
            >
              {initials(task.assigneeName)}
            </div>
          ) : (
            <div className="flex h-6 w-6 items-center justify-center rounded-full border border-dashed border-gray-300 text-[10px] text-gray-400">
              ?
            </div>
          )}
        </div>

        {task.storyPoints != null && (
          <span
            className={`rounded-full px-1.5 py-0.5 text-[11px] font-semibold ${spBadgeColor(task.storyPoints)}`}
          >
            {task.storyPoints}p
          </span>
        )}
      </div>

      {/* Hover quick-move panel — hidden while dragging */}
      {!snapshot.isDragging && (
        <div className="pointer-events-none absolute right-1.5 top-1.5 z-10 hidden flex-col gap-0.5 rounded-lg border border-gray-200 bg-white p-1.5 shadow-lg group-hover:pointer-events-auto group-hover:flex">
          <p className="mb-0.5 px-1.5 text-[10px] font-semibold uppercase tracking-wide text-gray-400">
            Move to
          </p>
          {otherColumns.map((col) => (
            <button
              key={col.status}
              onClick={(e) => {
                e.stopPropagation();
                onStatusChange(task.id, col.status);
              }}
              className="flex items-center gap-1.5 rounded px-2 py-1 text-left text-xs text-gray-700 hover:bg-gray-100"
            >
              <span className={`h-1.5 w-1.5 rounded-full ${col.color}`} />
              {col.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function TaskCard({ task, index, onStatusChange }: TaskCardProps) {
  return (
    <Draggable draggableId={task.id} index={index}>
      {(provided, snapshot) => (
        <CardContent
          task={task}
          provided={provided}
          snapshot={snapshot}
          onStatusChange={onStatusChange}
        />
      )}
    </Draggable>
  );
}

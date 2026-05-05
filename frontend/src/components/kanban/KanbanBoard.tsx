'use client';

import { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { DragDropContext, Droppable, DropResult } from '@hello-pangea/dnd';
import { useApi } from '@/lib/api';
import TaskCard, { Task, COLUMNS } from './TaskCard';

// ── Types ─────────────────────────────────────────────────────────────────────

export type BoardData = {
  todo: Task[];
  inProgress: Task[];
  inReview: Task[];
  done: Task[];
};

interface BackendTask {
  id: string;
  title: string;
  status: string;
  storyPoints: number | null;
  assigneeId: string | null;
  assignee: { id: string; name: string; level: number } | null;
}

interface BackendBoard {
  todo: BackendTask[];
  inProgress: BackendTask[];
  inReview: BackendTask[];
  done: BackendTask[];
}

export interface Member {
  userId: string;
  name: string;
}

interface KanbanBoardProps {
  sprintId: string;
  members?: Member[];
}

// ── Constants ─────────────────────────────────────────────────────────────────

const COLUMN_STATUS: Record<keyof BoardData, string> = {
  todo: 'Todo',
  inProgress: 'InProgress',
  inReview: 'InReview',
  done: 'Done',
};

const STATUS_TO_COL: Record<string, keyof BoardData> = {
  Todo: 'todo',
  InProgress: 'inProgress',
  InReview: 'inReview',
  Done: 'done',
};

const EMPTY_BOARD: BoardData = { todo: [], inProgress: [], inReview: [], done: [] };

const COLUMN_STYLES: Record<keyof BoardData, { header: string; drop: string }> = {
  todo:       { header: 'text-gray-600',  drop: 'bg-gray-50'   },
  inProgress: { header: 'text-blue-600',  drop: 'bg-blue-50/40' },
  inReview:   { header: 'text-amber-600', drop: 'bg-amber-50/40' },
  done:       { header: 'text-green-600', drop: 'bg-green-50/40' },
};

const SP_OPTIONS = [1, 2, 3, 5, 8, 13, 21];

// ── Helpers ───────────────────────────────────────────────────────────────────

function mapTask(t: BackendTask): Task {
  return {
    id: t.id,
    title: t.title,
    status: t.status,
    storyPoints: t.storyPoints,
    assigneeId: t.assigneeId,
    assigneeName: t.assignee?.name ?? null,
  };
}

function mapBoardData(data: BackendBoard): BoardData {
  return {
    todo: data.todo.map(mapTask),
    inProgress: data.inProgress.map(mapTask),
    inReview: data.inReview.map(mapTask),
    done: data.done.map(mapTask),
  };
}

// ── Add-task inline form ──────────────────────────────────────────────────────

interface AddTaskFormProps {
  sprintId: string;
  columnStatus: string;
  members: Member[];
  onSuccess: (task: Task) => void;
  onCancel: () => void;
}

function AddTaskForm({ sprintId, columnStatus, members, onSuccess, onCancel }: AddTaskFormProps) {
  const { apiPost } = useApi();
  const [title, setTitle] = useState('');
  const [assigneeId, setAssigneeId] = useState('');
  const [storyPoints, setStoryPoints] = useState('');
  const [error, setError] = useState<string | null>(null);
  const titleRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    titleRef.current?.focus();
  }, []);

  const mutation = useMutation({
    mutationFn: () =>
      apiPost<BackendTask>('/api/v1/tasks', {
        sprintId,
        title: title.trim(),
        status: columnStatus,
        ...(assigneeId && { assigneeId }),
        ...(storyPoints && { storyPoints: parseInt(storyPoints) }),
      }),
    onSuccess: (newTask) => {
      onSuccess(mapTask(newTask));
    },
    onError: (err: Error) => {
      setError(err.message ?? 'Failed to create task.');
    },
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setError(null);
    mutation.mutate();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-lg border border-teal-200 bg-white p-3 shadow-sm space-y-2"
    >
      <input
        ref={titleRef}
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Task title…"
        required
        className="w-full rounded-md border border-gray-200 px-2.5 py-1.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-teal-400 focus:outline-none focus:ring-1 focus:ring-teal-400"
      />

      {members.length > 0 && (
        <select
          value={assigneeId}
          onChange={(e) => setAssigneeId(e.target.value)}
          className="w-full rounded-md border border-gray-200 px-2.5 py-1.5 text-sm text-gray-700 focus:border-teal-400 focus:outline-none focus:ring-1 focus:ring-teal-400"
        >
          <option value="">Unassigned</option>
          {members.map((m) => (
            <option key={m.userId} value={m.userId}>
              {m.name}
            </option>
          ))}
        </select>
      )}

      <select
        value={storyPoints}
        onChange={(e) => setStoryPoints(e.target.value)}
        className="w-full rounded-md border border-gray-200 px-2.5 py-1.5 text-sm text-gray-700 focus:border-teal-400 focus:outline-none focus:ring-1 focus:ring-teal-400"
      >
        <option value="">No story points</option>
        {SP_OPTIONS.map((n) => (
          <option key={n} value={n}>
            {n} {n === 1 ? 'point' : 'points'}
          </option>
        ))}
      </select>

      {error && <p className="text-xs text-red-500">{error}</p>}

      <div className="flex items-center gap-2 pt-0.5">
        <button
          type="submit"
          disabled={mutation.isPending || !title.trim()}
          className="flex-1 rounded-md bg-teal-600 py-1.5 text-xs font-medium text-white transition-colors hover:bg-teal-700 disabled:opacity-40"
        >
          {mutation.isPending ? 'Adding…' : 'Add task'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 rounded-md border border-gray-200 py-1.5 text-xs font-medium text-gray-600 transition-colors hover:bg-gray-50"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

// ── Toast ─────────────────────────────────────────────────────────────────────

function Toast({ message, onDismiss }: { message: string; onDismiss: () => void }) {
  return (
    <div className="fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-xl border border-red-200 bg-white px-4 py-3 shadow-lg">
      <span className="text-sm text-red-600">{message}</span>
      <button onClick={onDismiss} className="text-gray-400 hover:text-gray-600 text-lg leading-none">
        ×
      </button>
    </div>
  );
}

// ── KanbanBoard ───────────────────────────────────────────────────────────────

export default function KanbanBoard({ sprintId, members = [] }: KanbanBoardProps) {
  const { apiGet, apiPut } = useApi();
  const queryClient = useQueryClient();

  const [board, setBoard] = useState<BoardData>(EMPTY_BOARD);
  const [addingInColumn, setAddingInColumn] = useState<keyof BoardData | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // ── Data fetching ───────────────────────────────────────────────────────────

  const { isLoading, isError } = useQuery<BackendBoard>({
    queryKey: ['tasks', sprintId],
    queryFn: () => apiGet(`/api/v1/tasks?sprintId=${sprintId}`),
    select: (data) => {
      setBoard(mapBoardData(data));
      return data;
    },
  });

  // Sync board when query data changes (e.g. after invalidation)
  useEffect(() => {
    const cached = queryClient.getQueryData<BackendBoard>(['tasks', sprintId]);
    if (cached) setBoard(mapBoardData(cached));
  }, [queryClient, sprintId]);

  // ── Toast ───────────────────────────────────────────────────────────────────

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  }

  // ── Status change (quick-move buttons on TaskCard) ──────────────────────────

  function handleStatusChange(taskId: string, newStatus: string) {
    const srcKey = (Object.keys(board) as (keyof BoardData)[]).find((k) =>
      board[k].some((t) => t.id === taskId)
    );
    if (!srcKey) return;

    const dstKey = STATUS_TO_COL[newStatus];
    if (!dstKey || srcKey === dstKey) return;

    const prevBoard = board;
    const srcTasks = [...prevBoard[srcKey]];
    const idx = srcTasks.findIndex((t) => t.id === taskId);
    const [moved] = srcTasks.splice(idx, 1);
    const dstTasks = [...prevBoard[dstKey], { ...moved, status: newStatus }];

    setBoard({ ...prevBoard, [srcKey]: srcTasks, [dstKey]: dstTasks });

    apiPut(`/api/v1/tasks/${taskId}`, { status: newStatus }).catch(() => {
      setBoard(prevBoard);
      showToast('Failed to move task. Please try again.');
    });

    // TODO Phase 6 — emit socket task:moved event here
  }

  // ── Drag and drop ───────────────────────────────────────────────────────────

  function onDragEnd(result: DropResult) {
    const { source, destination, draggableId } = result;
    if (!destination) return;
    if (
      source.droppableId === destination.droppableId &&
      source.index === destination.index
    )
      return;

    const srcKey = source.droppableId as keyof BoardData;
    const dstKey = destination.droppableId as keyof BoardData;
    const newStatus = COLUMN_STATUS[dstKey];
    const prevBoard = board;

    // Optimistic update
    const srcTasks = [...prevBoard[srcKey]];
    const [movedTask] = srcTasks.splice(source.index, 1);
    const updatedTask = { ...movedTask, status: newStatus };

    if (srcKey === dstKey) {
      srcTasks.splice(destination.index, 0, updatedTask);
      setBoard({ ...prevBoard, [srcKey]: srcTasks });
    } else {
      const dstTasks = [...prevBoard[dstKey]];
      dstTasks.splice(destination.index, 0, updatedTask);
      setBoard({ ...prevBoard, [srcKey]: srcTasks, [dstKey]: dstTasks });
    }

    // Persist to API
    apiPut(`/api/v1/tasks/${draggableId}`, { status: newStatus }).catch(() => {
      setBoard(prevBoard);
      showToast('Failed to move task. Please try again.');
    });

    // TODO Phase 6 — emit socket task:moved event here
  }

  // ── "Add task" success handler ──────────────────────────────────────────────

  function handleTaskCreated(colKey: keyof BoardData, task: Task) {
    setBoard((prev) => ({ ...prev, [colKey]: [...prev[colKey], task] }));
    setAddingInColumn(null);
    // Keep remote cache fresh
    queryClient.invalidateQueries({ queryKey: ['tasks', sprintId] });
  }

  // ── Render ──────────────────────────────────────────────────────────────────

  if (isLoading) {
    return (
      <div className="grid grid-cols-4 gap-4">
        {COLUMNS.map((col) => (
          <div key={col.key} className="h-64 animate-pulse rounded-xl bg-gray-100" />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <p className="text-sm text-red-500">Failed to load tasks. Please refresh.</p>
    );
  }

  return (
    <>
      <DragDropContext onDragEnd={onDragEnd}>
        <div className="grid grid-cols-4 gap-4 items-start">
          {COLUMNS.map((col) => {
            const colKey = col.key;
            const tasks = board[colKey];
            const styles = COLUMN_STYLES[colKey];
            const isAdding = addingInColumn === colKey;

            return (
              <div key={colKey} className="flex flex-col gap-0 rounded-xl border border-gray-200 bg-white overflow-hidden">
                {/* Column header */}
                <div className="flex items-center justify-between px-3 py-2.5 border-b border-gray-100">
                  <div className="flex items-center gap-2">
                    <span className={`h-2 w-2 rounded-full ${col.color}`} />
                    <h3 className={`text-xs font-semibold uppercase tracking-wide ${styles.header}`}>
                      {col.label}
                    </h3>
                    <span className="rounded-full bg-gray-100 px-1.5 py-0.5 text-[11px] font-semibold text-gray-500">
                      {tasks.length}
                    </span>
                  </div>

                  {/* Add task button */}
                  {!isAdding && (
                    <button
                      onClick={() => setAddingInColumn(colKey)}
                      title="Add task"
                      className="flex h-5 w-5 items-center justify-center rounded text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-colors text-base leading-none"
                    >
                      +
                    </button>
                  )}
                </div>

                {/* Card list */}
                <Droppable droppableId={colKey}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className={[
                        'flex flex-col gap-2 p-2 min-h-[120px] transition-colors',
                        snapshot.isDraggingOver ? styles.drop : '',
                      ].join(' ')}
                    >
                      {tasks.map((task, index) => (
                        <TaskCard
                          key={task.id}
                          task={task}
                          index={index}
                          onStatusChange={handleStatusChange}
                        />
                      ))}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>

                {/* Inline add-task form */}
                {isAdding && (
                  <div className="p-2 border-t border-gray-100">
                    <AddTaskForm
                      sprintId={sprintId}
                      columnStatus={COLUMN_STATUS[colKey]}
                      members={members}
                      onSuccess={(task) => handleTaskCreated(colKey, task)}
                      onCancel={() => setAddingInColumn(null)}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </DragDropContext>

      {toast && <Toast message={toast} onDismiss={() => setToast(null)} />}
    </>
  );
}

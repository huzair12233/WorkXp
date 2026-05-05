import { MeetingType } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { createRoom, deleteRoom, buildRoomName } from '../services/dailyco';

// ─── POST /meetings ────────────────────────────────────────────────────────────

export async function createMeeting(data: {
  projectAssignmentId: string;
  scheduledAt: Date;
  type: MeetingType;
  durationMinutes: number;
}) {
  const assignment = await prisma.projectAssignment.findUnique({
    where: { id: data.projectAssignmentId },
  });
  if (!assignment) {
    throw Object.assign(new Error('Project assignment not found'), { statusCode: 404 });
  }

  const roomName = buildRoomName(data.projectAssignmentId);
  const expirySeconds = data.durationMinutes * 60;
  const roomUrl = await createRoom(roomName, expirySeconds);

  return prisma.meeting.create({
    data: {
      projectAssignmentId: data.projectAssignmentId,
      scheduledAt: data.scheduledAt,
      type: data.type,
      roomUrl,
    },
  });
}

// ─── GET /meetings/:id ─────────────────────────────────────────────────────────

export async function getMeetingById(id: string) {
  return prisma.meeting.findUnique({
    where: { id },
    select: {
      id: true,
      roomUrl: true,
      scheduledAt: true,
      type: true,
      recordingUrl: true,
      projectAssignmentId: true,
      createdAt: true,
    },
  });
}

// ─── GET /meetings?projectAssignmentId= ───────────────────────────────────────

export async function listMeetings(projectAssignmentId: string) {
  const assignment = await prisma.projectAssignment.findUnique({
    where: { id: projectAssignmentId },
  });
  if (!assignment) {
    throw Object.assign(new Error('Project assignment not found'), { statusCode: 404 });
  }

  const meetings = await prisma.meeting.findMany({
    where: { projectAssignmentId },
    orderBy: { scheduledAt: 'asc' },
    select: {
      id: true,
      roomUrl: true,
      scheduledAt: true,
      type: true,
      recordingUrl: true,
      projectAssignmentId: true,
      createdAt: true,
    },
  });

  const now = new Date();
  return meetings.map((m) => ({
    ...m,
    isUpcoming: m.scheduledAt > now,
  }));
}

// ─── DELETE /meetings/:id ──────────────────────────────────────────────────────

export async function deleteMeeting(id: string) {
  const meeting = await prisma.meeting.findUnique({ where: { id } });
  if (!meeting) throw Object.assign(new Error('Meeting not found'), { statusCode: 404 });

  // Extract room name from the Daily.co URL (last path segment)
  const roomName = meeting.roomUrl.split('/').pop();
  if (roomName) await deleteRoom(roomName);

  await prisma.meeting.delete({ where: { id } });
}

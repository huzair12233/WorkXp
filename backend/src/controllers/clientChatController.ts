import { Response, NextFunction } from 'express';
import Anthropic from '@anthropic-ai/sdk';
import { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { AuthRequest } from '../types/express';
import {
  buildClientSystemPrompt,
  buildFeedbackPrompt,
  clientPersonas,
  ClientPersona,
  ConversationMessage,
} from '../lib/prompts';
import { selectModel } from '../lib/modelRouter';
import { logApiCall } from '../lib/costLogger';

// ─── Anthropic singleton ──────────────────────────────────────────────────────

let _anthropic: Anthropic | null = null;

function getAnthropicClient(): Anthropic {
  if (_anthropic) return _anthropic;
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) throw Object.assign(new Error('ANTHROPIC_API_KEY is not set'), { statusCode: 500 });
  _anthropic = new Anthropic({ apiKey });
  return _anthropic;
}

// ─── Token estimation (1 token ≈ 4 chars) ────────────────────────────────────

export function estimateTokens(messages: { content: string }[]): number {
  return Math.ceil(messages.reduce((sum, m) => sum + m.content.length, 0) / 4);
}

// ─── Pleasantry shortcut ──────────────────────────────────────────────────────

const PLEASANTRIES = new Set(['hello', 'hi', 'hey', 'ok', 'thanks', 'got it']);

function isPleasantry(message: string): boolean {
  return message.length < 20 && PLEASANTRIES.has(message.trim().toLowerCase());
}

// ─── GET /api/v1/client-chat/history ─────────────────────────────────────────

export async function getClientChatHistory(projectAssignmentId: string) {
  const assignment = await prisma.projectAssignment.findUnique({
    where: { id: projectAssignmentId },
    include: { project: true },
  });

  if (!assignment) {
    throw Object.assign(new Error('Project assignment not found'), { statusCode: 404 });
  }

  const { project } = assignment;

  // Eagerly assign persona so the identity header always has data to render
  let persona: ClientPersona;
  if (project.clientPersonaJson) {
    persona = project.clientPersonaJson as unknown as ClientPersona;
  } else {
    const picked = clientPersonas[(project.level - 1) % clientPersonas.length];
    await prisma.project.update({
      where: { id: project.id },
      data: { clientPersonaJson: picked as unknown as Prisma.InputJsonValue },
    });
    persona = picked;
  }

  const messages = await prisma.clientMessage.findMany({
    where: { projectAssignmentId },
    orderBy: { createdAt: 'asc' },
    select: { id: true, role: true, content: true, createdAt: true },
  });

  return { persona, messages };
}

// ─── POST /api/v1/client-chat ─────────────────────────────────────────────────

const TOKEN_BUDGET = 2000;

export async function clientChat(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const { projectAssignmentId, message } = req.body as {
    projectAssignmentId: string;
    message: string;
  };

  // ── 1. All DB lookups happen before SSE headers are set ───────────────────
  let persona: ClientPersona;
  let projectBrief: string;
  let currentSprint: number;
  let sprintGoal: string;

  try {
    const assignment = await prisma.projectAssignment.findUnique({
      where: { id: projectAssignmentId },
      include: {
        project: true,
        sprints: {
          orderBy: { number: 'desc' },
          take: 1,
        },
      },
    });

    if (!assignment) {
      res.status(404).json({ error: 'Project assignment not found' });
      return;
    }

    const { project } = assignment;
    const latestSprint = assignment.sprints[0] ?? null;

    // Resolve or assign a client persona, persisting the choice to DB
    if (project.clientPersonaJson) {
      persona = project.clientPersonaJson as unknown as ClientPersona;
    } else {
      const picked = clientPersonas[(project.level - 1) % clientPersonas.length];
      await prisma.project.update({
        where: { id: project.id },
        data: { clientPersonaJson: picked as unknown as Prisma.InputJsonValue },
      });
      persona = picked;
    }

    projectBrief = project.clientBrief ?? project.description;
    currentSprint = latestSprint?.number ?? 1;
    sprintGoal = latestSprint
      ? `Sprint ${latestSprint.number}: deliver key features for ${project.title}`
      : `Kickoff and initial delivery for ${project.title}`;
  } catch (err) {
    next(err);
    return;
  }

  // ── 2. Set SSE headers ────────────────────────────────────────────────────
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no'); // disable Nginx buffering
  res.flushHeaders();

  const writeSSE = (data: string): void => {
    if (!res.writableEnded) res.write(`data: ${data}\n\n`);
  };

  // ── 3. Load history, save user message, stream ────────────────────────────
  try {
    // Sliding window: last 10 messages only
    const rawHistory = await prisma.clientMessage.findMany({
      where: { projectAssignmentId },
      orderBy: { createdAt: 'desc' },
      take: 10,
      select: { role: true, content: true },
    });
    rawHistory.reverse(); // oldest → newest

    // Trim from oldest until within token budget
    while (rawHistory.length > 0 && estimateTokens(rawHistory) > TOKEN_BUDGET) {
      rawHistory.shift();
    }

    // Persist user message
    await prisma.clientMessage.create({
      data: { projectAssignmentId, role: 'user', content: message },
    });

    // ── Pleasantry shortcut — skip Claude for social openers ─────────────
    if (isPleasantry(message)) {
      const ack = `${persona.clientName.split(' ')[0]} — got it, thanks.`;
      await prisma.clientMessage.create({
        data: { projectAssignmentId, role: 'assistant', content: ack },
      });
      writeSSE(JSON.stringify({ text: ack }));
      writeSSE('[DONE]');
      res.end();
      return;
    }

    // Build the message array sent to Anthropic
    const messages: Anthropic.MessageParam[] = [
      ...rawHistory.map((m) => ({
        role: m.role as 'user' | 'assistant',
        content: m.content,
      })),
      { role: 'user', content: message },
    ];

    const systemPrompt = buildClientSystemPrompt({
      clientName: persona.clientName,
      clientRole: persona.clientRole,
      companyName: persona.companyName,
      companyDescription: persona.companyDescription,
      projectBrief,
      clientPersonality: persona.personality,
      currentSprint,
      sprintGoal,
    });

    // ── 4. Stream from Anthropic ────────────────────────────────────────────
    const stream = getAnthropicClient().messages.stream({
      model: selectModel('chat'),
      max_tokens: 1000,
      system: systemPrompt,
      messages,
    });

    stream.on('text', (text: string) => {
      writeSSE(JSON.stringify({ text }));
    });

    stream.on('finalMessage', async (msg: Anthropic.Message) => {
      const fullResponse = msg.content
        .filter((b): b is Anthropic.TextBlock => b.type === 'text')
        .map((b) => b.text)
        .join('');

      logApiCall(selectModel('chat'), msg.usage.input_tokens, msg.usage.output_tokens);

      try {
        await prisma.clientMessage.create({
          data: { projectAssignmentId, role: 'assistant', content: fullResponse },
        });
      } catch (dbErr) {
        console.error('[clientChat] failed to persist assistant message', dbErr);
      }

      writeSSE('[DONE]');
      res.end();
    });

    stream.on('error', (err: Error) => {
      console.error('[clientChat] Anthropic stream error', err);
      writeSSE(JSON.stringify({ error: err.message ?? 'Stream error' }));
      res.end();
    });

    // Abort the stream cleanly if the client disconnects early
    req.on('close', () => {
      stream.abort();
    });
  } catch (err) {
    console.error('[clientChat] setup error', err);
    writeSSE(JSON.stringify({ error: 'Failed to start stream' }));
    res.end();
  }
}

// ─── POST /api/v1/client-chat/feedback ───────────────────────────────────────

export async function generateSprintFeedback(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const { projectAssignmentId, sprintId } = req.body as {
    projectAssignmentId: string;
    sprintId: string;
  };

  try {
    // 1. Verify sprint exists and belongs to this projectAssignment
    const sprint = await prisma.sprint.findUnique({
      where: { id: sprintId },
    });

    if (!sprint || sprint.projectAssignmentId !== projectAssignmentId) {
      res.status(404).json({ error: 'Sprint not found for this project assignment' });
      return;
    }

    // 2. Load ALL client messages for the full sprint context
    const rawMessages = await prisma.clientMessage.findMany({
      where: { projectAssignmentId },
      orderBy: { createdAt: 'asc' },
      select: { role: true, content: true },
    });

    // 3. Call Claude Haiku (non-streaming, cost-efficient)
    const sprintGoal = `Sprint ${sprint.number}: complete sprint objectives for assignment`;
    const prompt = buildFeedbackPrompt(
      rawMessages as ConversationMessage[],
      sprint.number,
      sprintGoal
    );

    const aiResponse = await getAnthropicClient().messages.create({
      model: selectModel('feedback'),
      max_tokens: 800,
      messages: [{ role: 'user', content: prompt }],
    });

    logApiCall(selectModel('feedback'), aiResponse.usage.input_tokens, aiResponse.usage.output_tokens);

    // 4. Parse the JSON response
    const rawText =
      aiResponse.content[0].type === 'text' ? aiResponse.content[0].text : '';

    let parsed: { score: number; wentWell: string[]; improve: string[]; summary: string };
    try {
      parsed = JSON.parse(rawText);
    } catch {
      console.error('[generateSprintFeedback] AI returned non-JSON:', rawText);
      res.status(500).json({ error: 'AI feedback generation failed' });
      return;
    }

    const score = Math.min(10, Math.max(1, Math.round(parsed.score)));

    // 5. Save (upsert so re-generation is safe given the @unique sprintId constraint)
    const feedback = await prisma.sprintFeedback.upsert({
      where: { sprintId },
      create: {
        sprintId,
        projectAssignmentId,
        score,
        wentWell: parsed.wentWell,
        improve: parsed.improve,
        summary: parsed.summary,
      },
      update: {
        score,
        wentWell: parsed.wentWell,
        improve: parsed.improve,
        summary: parsed.summary,
      },
    });

    // 6. Award XP to all team members based on score
    const xpAmount = score >= 8 ? 100 : score >= 5 ? 50 : 10;

    const assignment = await prisma.projectAssignment.findUnique({
      where: { id: projectAssignmentId },
      include: { team: { include: { members: true } } },
    });

    if (assignment) {
      const userIds = assignment.team.members.map((m) => m.userId);
      await prisma.user.updateMany({
        where: { id: { in: userIds } },
        data: { xp: { increment: xpAmount } },
      });
    }

    // 7. Return result
    res.status(200).json({ feedback, xpAwarded: xpAmount });
  } catch (err) {
    next(err);
  }
}

// ─── GET /api/v1/client-chat/feedback?sprintId= ──────────────────────────────

export async function getSprintFeedback(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const { sprintId } = req.query as { sprintId?: string };

  if (!sprintId) {
    res.status(400).json({ error: 'sprintId query parameter is required' });
    return;
  }

  try {
    const feedback = await prisma.sprintFeedback.findUnique({
      where: { sprintId },
    });

    res.status(200).json({ feedback });
  } catch (err) {
    next(err);
  }
}

const DAILY_API_URL = 'https://api.daily.co/v1';

function getApiKey(): string {
  const key = process.env.DAILY_API_KEY;
  if (!key) throw Object.assign(new Error('DAILY_API_KEY is not set'), { statusCode: 500 });
  return key;
}

interface DailyRoomResponse {
  name: string;
  url: string;
  id: string;
}

// ─── createRoom ───────────────────────────────────────────────────────────────

export async function createRoom(
  name: string,
  expirySeconds: number = 7200
): Promise<string> {
  const res = await fetch(`${DAILY_API_URL}/rooms`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${getApiKey()}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      name,
      properties: {
        exp: Math.floor(Date.now() / 1000) + expirySeconds,
        enable_recording: 'cloud',
      },
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw Object.assign(
      new Error(`Daily.co createRoom failed: ${res.status} ${body}`),
      { statusCode: 502 }
    );
  }

  const data = (await res.json()) as DailyRoomResponse;
  return data.url;
}

// ─── deleteRoom ───────────────────────────────────────────────────────────────

export async function deleteRoom(name: string): Promise<void> {
  const res = await fetch(`${DAILY_API_URL}/rooms/${encodeURIComponent(name)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${getApiKey()}` },
  });

  // 404 means already gone — treat as success
  if (!res.ok && res.status !== 404) {
    const body = await res.text();
    throw Object.assign(
      new Error(`Daily.co deleteRoom failed: ${res.status} ${body}`),
      { statusCode: 502 }
    );
  }
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

export function buildRoomName(projectAssignmentId: string): string {
  // Daily.co room names: lowercase alphanumeric + hyphens, max 40 chars
  const suffix = Date.now().toString(36); // compact timestamp
  return `workxp-${projectAssignmentId.slice(-8)}-${suffix}`.toLowerCase();
}

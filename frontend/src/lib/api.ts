'use client';

import { useAuth } from '@clerk/nextjs';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

// ─── Core fetch ───────────────────────────────────────────────────────────────

async function request<T>(
  path: string,
  options: RequestInit,
  token?: string | null
): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers ?? {}),
    },
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: res.statusText }));
    const err = new Error(body.error ?? `Request failed: ${res.status}`) as Error & { status: number };
    err.status = res.status;
    throw err;
  }

  // 204 No Content
  if (res.status === 204) return undefined as T;

  return res.json() as Promise<T>;
}

// ─── useApi hook — use this in components ─────────────────────────────────────

export function useApi() {
  const { getToken } = useAuth();

  async function apiGet<T>(path: string): Promise<T> {
    const token = await getToken();
    return request<T>(path, { method: 'GET' }, token);
  }

  async function apiPost<T>(path: string, body: unknown): Promise<T> {
    const token = await getToken();
    return request<T>(path, { method: 'POST', body: JSON.stringify(body) }, token);
  }

  async function apiPut<T>(path: string, body: unknown): Promise<T> {
    const token = await getToken();
    return request<T>(path, { method: 'PUT', body: JSON.stringify(body) }, token);
  }

  async function apiPatch<T>(path: string, body: unknown): Promise<T> {
    const token = await getToken();
    return request<T>(path, { method: 'PATCH', body: JSON.stringify(body) }, token);
  }

  async function apiDelete<T>(path: string): Promise<T> {
    const token = await getToken();
    return request<T>(path, { method: 'DELETE' }, token);
  }

  return { apiGet, apiPost, apiPut, apiPatch, apiDelete };
}

// ─── Server-side / unauthenticated helper (token passed explicitly) ───────────

export function createApiClient(token: string | null) {
  return {
    get: <T>(path: string) => request<T>(path, { method: 'GET' }, token),
    post: <T>(path: string, body: unknown) =>
      request<T>(path, { method: 'POST', body: JSON.stringify(body) }, token),
    put: <T>(path: string, body: unknown) =>
      request<T>(path, { method: 'PUT', body: JSON.stringify(body) }, token),
    patch: <T>(path: string, body: unknown) =>
      request<T>(path, { method: 'PATCH', body: JSON.stringify(body) }, token),
    delete: <T>(path: string) => request<T>(path, { method: 'DELETE' }, token),
  };
}

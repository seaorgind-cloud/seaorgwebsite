const API_BASE = '/api';

export interface BootstrapPayload {
  ok: boolean;
  configured: boolean;
  users?: unknown[];
  applications?: unknown[];
  events?: unknown[];
  tickets?: unknown[];
  donations?: unknown[];
  news?: unknown[];
  jobs?: unknown[];
  concerns?: unknown[];
  campaigns?: unknown[];
}

export async function apiBootstrap(): Promise<BootstrapPayload | null> {
  try {
    const res = await fetch(`${API_BASE}/bootstrap`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
    const ct = res.headers.get('content-type') || '';
    if (!res.ok || !ct.includes('application/json')) return null;
    const data = (await res.json()) as BootstrapPayload;
    if (!data.ok || !data.configured) return null;
    return data;
  } catch {
    return null;
  }
}

export async function apiSyncUpsert(resource: string, payload: unknown): Promise<void> {
  try {
    await fetch(`${API_BASE}/${resource}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    });
  } catch {
    // Graceful no-op when running offline/localhost without PHP server
  }
}

export async function apiSyncDelete(resource: string, id: string): Promise<void> {
  try {
    await fetch(`${API_BASE}/${resource}/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Accept: 'application/json' },
    });
  } catch {
    // Graceful no-op when running offline/localhost without PHP server
  }
}

export async function apiSendOtp(payload: {
  channel: 'whatsapp' | 'email';
  target: string;
  code: string;
  countryCode?: string;
}): Promise<{ ok: boolean; delivered: boolean; channel: string; message?: string }> {
  try {
    const res = await fetch(`${API_BASE}/otp/send`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    });
    const ct = res.headers.get('content-type') || '';
    if (!res.ok || !ct.includes('application/json')) {
      return { ok: false, delivered: false, channel: payload.channel };
    }
    return (await res.json()) as {
      ok: boolean;
      delivered: boolean;
      channel: string;
      message?: string;
    };
  } catch {
    return { ok: false, delivered: false, channel: payload.channel };
  }
}

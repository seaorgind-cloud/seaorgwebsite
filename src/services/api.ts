import type { RazorpayConfig } from '../types';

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
  paymentConfig?: RazorpayConfig;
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
  countryCode?: string;
}): Promise<{
  ok: boolean;
  delivered: boolean;
  channel: string;
  previewCode?: string;
  message?: string;
}> {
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
      previewCode?: string;
      message?: string;
    };
  } catch {
    return { ok: false, delivered: false, channel: payload.channel };
  }
}

export async function apiVerifyOtp(payload: {
  channel: 'whatsapp' | 'email';
  target: string;
  code: string;
}): Promise<{ ok: boolean; verified: boolean; error?: string }> {
  try {
    const res = await fetch(`${API_BASE}/otp/verify`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    });
    const ct = res.headers.get('content-type') || '';
    if (!ct.includes('application/json')) {
      return { ok: false, verified: false, error: 'Verification service unavailable.' };
    }
    return (await res.json()) as { ok: boolean; verified: boolean; error?: string };
  } catch {
    return { ok: false, verified: false, error: 'Network error while verifying OTP.' };
  }
}

export async function apiCreateRazorpayOrder(payload: {
  amountInr: number;
  receipt?: string;
  notes?: Record<string, string>;
}): Promise<{ ok: boolean; orderId?: string | null; keyId?: string; error?: string }> {
  try {
    const res = await fetch(`${API_BASE}/razorpay/order`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    });
    const ct = res.headers.get('content-type') || '';
    if (!ct.includes('application/json')) return { ok: false };
    return (await res.json()) as { ok: boolean; orderId?: string | null; keyId?: string; error?: string };
  } catch {
    return { ok: false };
  }
}

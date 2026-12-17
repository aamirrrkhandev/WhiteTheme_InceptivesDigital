import type { APIRoute } from 'astro';
import { THIRD_PARTY_APIS_ENABLED } from '@/config/third-party';

export const prerender = false;

const MAX_PAYLOAD_BYTES = 32 * 1024;
const DEDUP_TTL_MS = 10 * 60 * 1000;
const DEDUP_MAX_ENTRIES = 1000;
const ZAPIER_TIMEOUT_MS = 10_000;

const SENSITIVE_KEY_PATTERNS = [
  'turnstiletoken',
  'cf-turnstile-response',
  'captcha',
  'password',
  'pass',
  'secret',
  'token',
  'authorization',
];

const acceptedSubmissions = new Map<string, number>();
const inFlightSubmissions = new Set<string>();

function isOriginAllowed(origin: string | null): boolean {
  if (!origin) return true;
  try {
    const { hostname } = new URL(origin);
    return (
      hostname === 'localhost' ||
      hostname === '127.0.0.1' ||
      hostname === 'inceptivesdigital.com' ||
      hostname.endsWith('.inceptivesdigital.com') ||
      hostname.endsWith('.vercel.app')
    );
  } catch {
    return false;
  }
}

function pruneDedupCache(): void {
  const now = Date.now();
  for (const [key, ts] of acceptedSubmissions.entries()) {
    if (now - ts > DEDUP_TTL_MS) acceptedSubmissions.delete(key);
  }
  while (acceptedSubmissions.size > DEDUP_MAX_ENTRIES) {
    const oldestKey = acceptedSubmissions.keys().next().value;
    if (oldestKey) acceptedSubmissions.delete(oldestKey);
    else break;
  }
}

function sanitizeFields(fields: Record<string, unknown>): Record<string, string> {
  const cleaned: Record<string, string> = {};
  for (const [key, value] of Object.entries(fields)) {
    const lower = key.toLowerCase();
    if (SENSITIVE_KEY_PATTERNS.some((pat) => lower.includes(pat))) continue;
    if (value === null || value === undefined) continue;
    cleaned[key.trim().slice(0, 120)] = String(value).trim().slice(0, 4000);
  }
  return cleaned;
}

async function verifyTurnstile(token: string, secretKey: string): Promise<{ ok: boolean; codes?: string[] }> {
  const formData = new URLSearchParams();
  formData.append('secret', secretKey);
  formData.append('response', token);

  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: formData.toString(),
  });
  const data = (await res.json()) as { success?: boolean; 'error-codes'?: string[] };
  return { ok: Boolean(data.success), codes: data['error-codes'] };
}

export const POST: APIRoute = async ({ request }) => {
  const origin = request.headers.get('origin');
  if (!isOriginAllowed(origin)) {
    return new Response(JSON.stringify({ ok: false, error: 'Origin not permitted' }), {
      status: 403,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const rawBody = await request.text();
  if (new TextEncoder().encode(rawBody).length > MAX_PAYLOAD_BYTES) {
    return new Response(JSON.stringify({ ok: false, error: 'Payload too large (max 32 KB)' }), {
      status: 413,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  let body: Record<string, unknown>;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return new Response(JSON.stringify({ ok: false, error: 'Invalid JSON payload' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const submissionId = typeof body.submissionId === 'string' ? body.submissionId.trim() : '';
  const formId = typeof body.formId === 'string' ? body.formId.trim() : '';
  const formName = typeof body.formName === 'string' ? body.formName.trim() : '';
  const fields = body.fields && typeof body.fields === 'object' ? (body.fields as Record<string, unknown>) : null;

  if (!submissionId || !formId || !formName || !fields) {
    return new Response(JSON.stringify({ ok: false, error: 'Missing required form metadata or fields' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  pruneDedupCache();

  if (acceptedSubmissions.has(submissionId)) {
    return new Response(JSON.stringify({ ok: true, zapierAccepted: true, duplicate: true, submissionId }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  if (inFlightSubmissions.has(submissionId)) {
    return new Response(JSON.stringify({ ok: false, error: 'Submission already in-flight' }), {
      status: 409,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const cleanFields = sanitizeFields(fields);
  const emailValue = Object.entries(cleanFields).find(([k]) => k.toLowerCase().includes('email'))?.[1] ?? '';
  if (emailValue && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailValue)) {
    return new Response(JSON.stringify({ ok: false, error: 'Invalid email address' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  if (!THIRD_PARTY_APIS_ENABLED) {
    acceptedSubmissions.set(submissionId, Date.now());
    return new Response(JSON.stringify({ ok: true, forwarded: false, submissionId }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  // Turnstile verification
  const turnstileRequired = body.turnstileRequired !== false;
  if (turnstileRequired) {
    const token = typeof body.turnstileToken === 'string' ? body.turnstileToken.trim() : '';
    const secret = process.env.TURNSTILE_SECRET_KEY;
    if (!token) {
      return new Response(JSON.stringify({ ok: false, error: 'Missing Turnstile token' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    if (!secret) {
      return new Response(JSON.stringify({ ok: false, error: 'Server Turnstile configuration missing' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    const check = await verifyTurnstile(token, secret);
    if (!check.ok) {
      return new Response(JSON.stringify({ ok: false, error: 'Turnstile verification failed', codes: check.codes }), {
        status: 403,
        headers: { 'Content-Type': 'application/json' },
      });
    }
  }

  const zapierUrl = process.env.ZAPIER_WEBHOOK_URL;
  if (!zapierUrl) {
    return new Response(JSON.stringify({ ok: false, error: 'ZAPIER_WEBHOOK_URL is not configured' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  inFlightSubmissions.add(submissionId);
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), ZAPIER_TIMEOUT_MS);

    const zapierPayload = {
      submissionId,
      formId,
      formName,
      sourceUrl: typeof body.sourceUrl === 'string' ? body.sourceUrl : '',
      submittedAt: typeof body.submittedAt === 'string' ? body.submittedAt : new Date().toISOString(),
      fields: cleanFields,
      attribution: body.attribution && typeof body.attribution === 'object' ? body.attribution : {},
    };

    const zapRes = await fetch(zapierUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(zapierPayload),
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (!zapRes.ok) {
      return new Response(JSON.stringify({ ok: false, error: 'Zapier rejected lead payload' }), {
        status: 502,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    acceptedSubmissions.set(submissionId, Date.now());
    return new Response(JSON.stringify({ ok: true, zapierAccepted: true, submissionId }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    const isTimeout = err instanceof Error && err.name === 'AbortError';
    return new Response(
      JSON.stringify({ ok: false, error: isTimeout ? 'Zapier request timed out' : 'Lead forwarding failed' }),
      { status: isTimeout ? 504 : 502, headers: { 'Content-Type': 'application/json' } }
    );
  } finally {
    inFlightSubmissions.delete(submissionId);
  }
};

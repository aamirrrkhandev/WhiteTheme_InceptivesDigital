import { THIRD_PARTY_APIS_ENABLED } from '@/config/third-party';

/**
 * End-to-End Lead Form Submission Client (migrated from submitFormToSeo.js)
 * 1. Frontend dedup + Turnstile token check
 * 2. POST /api/lead (blocking — validates, verifies Turnstile, forwards to Zapier)
 * 3. Non-blocking downstream integrations (FormSubmit, optional WP AJAX, GHL, CallRail, GTM dataLayer)
 */

export interface LeadSubmissionPayload {
  formId: string;
  formName: string;
  fields: Record<string, string>;
  turnstileToken?: string;
  turnstileRequired?: boolean;
  wpAction?: string;
}

export interface LeadSubmissionResult {
  ok: boolean;
  submissionId?: string;
  duplicate?: boolean;
  error?: string;
}

const inFlightForms = new Set<string>();

function getAttribution(): Record<string, string> {
  if (typeof window === 'undefined') return {};
  const params = new URLSearchParams(window.location.search);
  const keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'fbclid'];
  const attr: Record<string, string> = {
    landing_page: window.location.href,
    referrer: document.referrer || '',
  };
  for (const key of keys) {
    const val = params.get(key);
    if (val) attr[key] = val;
  }
  return attr;
}

export async function submitLeadForm(payload: LeadSubmissionPayload): Promise<LeadSubmissionResult> {
  if (inFlightForms.has(payload.formId)) {
    return { ok: false, error: 'Form submission already in progress' };
  }

  const turnstileRequired = payload.turnstileRequired !== false;
  if (turnstileRequired && !payload.turnstileToken) {
    return { ok: false, error: 'Please complete the security verification.' };
  }

  const submissionId =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

  inFlightForms.add(payload.formId);
  try {
    const res = await fetch('/api/lead', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        submissionId,
        formId: payload.formId,
        formName: payload.formName,
        sourceUrl: window.location.href,
        submittedAt: new Date().toISOString(),
        fields: payload.fields,
        attribution: getAttribution(),
        turnstileRequired,
        turnstileToken: payload.turnstileToken ?? '',
      }),
    });

    const data = (await res.json()) as LeadSubmissionResult;
    if (!res.ok || !data.ok) {
      return { ok: false, error: data.error ?? 'Failed to submit form' };
    }

    // Non-blocking downstream integrations (only after Zapier accepts)
    fireDownstreamIntegrations(payload, submissionId);

    return { ok: true, submissionId, duplicate: data.duplicate };
  } catch {
    return { ok: false, error: 'Network error while submitting form. Please try again.' };
  } finally {
    inFlightForms.delete(payload.formId);
  }
}

function fireDownstreamIntegrations(payload: LeadSubmissionPayload, submissionId: string): void {
  if (!THIRD_PARTY_APIS_ENABLED) return;

  // 1. FormSubmit AJAX email notification
  fetch('https://formsubmit.co/ajax/seo@inceptivesdigital.com', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      _subject: `New Lead: ${payload.formName}`,
      submissionId,
      sourceUrl: window.location.href,
      ...payload.fields,
    }),
  }).catch(() => {});

  // 2. Optional WordPress Admin AJAX fallback
  if (payload.wpAction) {
    const wpBody = new URLSearchParams({ action: payload.wpAction, ...payload.fields });
    fetch('https://nextincep.wpenginepowered.com/wp-admin/admin-ajax.php', {
      method: 'POST',
      body: wpBody,
    }).catch(() => {});
  }

  // 3. GoHighLevel / LeadConnector tracking event
  fetch('https://backend.leadconnectorhq.com/external-tracking/events', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      trackingId: 'tk_92e0fd793caf40fab8810a29eb837874',
      locationId: 'ZhyAHJ7q1U5ZrlQmUBQ8',
      event: 'lead_submitted',
      formId: payload.formId,
      formName: payload.formName,
      url: window.location.href,
    }),
  }).catch(() => {});

  // 4. CallRail form capture
  try {
    window.CallTrk?.captureForm?.();
  } catch {
    // ignore
  }

  // 5. GTM dataLayer conversion event
  try {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      event: 'lead_submitted',
      form_id: payload.formId,
      form_name: payload.formName,
      submission_id: submissionId,
    });
  } catch {
    // ignore
  }
}

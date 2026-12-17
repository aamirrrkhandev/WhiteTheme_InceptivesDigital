/**
 * Performance-safe Delayed Tracking & LiveChat Facade
 * Loads GTM (GTM-5BV286F5) + GoHighLevel external tracking ONLY after first user interaction
 * or a 5-second idle timeout so initial Mobile/Desktop Lighthouse remains 98-100.
 */
import { THIRD_PARTY_APIS_ENABLED } from '@/config/third-party';

const GTM_ID = 'GTM-5BV286F5';
const GHL_SCRIPT_URL = 'https://clients.inceptivesdigital.com/js/external-tracking.js';
const GHL_TRACKING_ID = 'tk_92e0fd793caf40fab8810a29eb837874';

declare global {
  interface Window {
    dataLayer: Record<string, unknown>[];
    __trackingBooted?: boolean;
    LiveChatWidget?: {
      call: (method: string, ...args: unknown[]) => void;
    };
    CallTrk?: {
      swap: () => void;
      captureForm: () => void;
    };
  }
}

function loadGtmAndGhl(): void {
  if (window.__trackingBooted) return;
  window.__trackingBooted = true;

  // 1. Google Tag Manager (GA4, Google Ads, Meta Pixel, OpenAI Ads, Clarity, CallRail)
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });

  const gtmScript = document.createElement('script');
  gtmScript.async = true;
  gtmScript.src = `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`;
  document.head.appendChild(gtmScript);

  // 2. GoHighLevel External Tracking SDK
  const ghlScript = document.createElement('script');
  ghlScript.async = true;
  ghlScript.src = GHL_SCRIPT_URL;
  ghlScript.setAttribute('data-tracking-id', GHL_TRACKING_ID);
  document.head.appendChild(ghlScript);
}

export function initDelayedTracking(): void {
  if (!THIRD_PARTY_APIS_ENABLED) return;
  if (typeof window === 'undefined') return;

  // Trigger CallRail swap on Astro View Transitions navigation if already loaded
  if (window.__trackingBooted) {
    try {
      window.CallTrk?.swap?.();
    } catch {
      // ignore
    }
    return;
  }

  const events: (keyof WindowEventMap)[] = ['scroll', 'pointerdown', 'keydown', 'mousemove', 'touchstart'];
  let timerId: number | null = null;

  const trigger = () => {
    events.forEach((ev) => window.removeEventListener(ev, trigger));
    if (timerId !== null) window.clearTimeout(timerId);
    loadGtmAndGhl();
  };

  events.forEach((ev) => window.addEventListener(ev, trigger, { passive: true, once: true }));
  timerId = window.setTimeout(trigger, 5000);

  // LiveChat Facade Button: triggers GTM + maximizes LiveChat on click
  const chatBtn = document.getElementById('livechat-facade-btn');
  if (chatBtn && !chatBtn.dataset.bound) {
    chatBtn.dataset.bound = 'true';
    chatBtn.addEventListener('click', () => {
      trigger();
      const poll = window.setInterval(() => {
        if (window.LiveChatWidget) {
          window.LiveChatWidget.call('maximize');
          chatBtn.style.display = 'none';
          window.clearInterval(poll);
        }
      }, 250);
      window.setTimeout(() => window.clearInterval(poll), 8000);
    });
  }
}

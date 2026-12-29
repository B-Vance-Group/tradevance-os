import {
  Analytics,
  initializeAnalytics,
  isSupported,
  logEvent,
} from 'firebase/analytics';
import { app } from '../firebase';

let analyticsPromise: Promise<Analytics | null> | null = null;

function getAnalyticsInstance(): Promise<Analytics | null> {
  if (typeof window === 'undefined') return Promise.resolve(null);
  if (analyticsPromise) return analyticsPromise;

  analyticsPromise = (async () => {
    try {
      const supported = await isSupported();
      if (!supported) return null;

      // Strictly isolate GA4 cookies to os.tradevanceglobal.com (host-only)
      // with a dedicated cookie prefix so traffic never merges with tradevanceglobal.com.
      const host = window.location.hostname;
      const isCustomSubdomain = host === 'os.tradevanceglobal.com';

      return initializeAnalytics(app, {
        config: {
          send_page_view: false,
          cookie_domain: isCustomSubdomain ? 'os.tradevanceglobal.com' : 'none',
          cookie_prefix: 'tvos',
          cookie_flags: window.location.protocol === 'https:' ? 'SameSite=Lax;Secure' : 'SameSite=Lax',
          app_name: 'Tradevance OS',
        },
      });
    } catch {
      // Blocked by ad-blocker or unsupported browser context — fail silently
      return null;
    }
  })();

  return analyticsPromise;
}

export function initAnalytics(): void {
  void getAnalyticsInstance();
}

export function trackEvent(
  eventName: string,
  params?: Record<string, string | number | boolean | undefined>
): void {
  void getAnalyticsInstance().then((instance) => {
    if (!instance) return;
    try {
      logEvent(instance, eventName, params);
    } catch {
      // Ignore analytics transport errors
    }
  });
}

export function trackPageView(pathname: string, title?: string): void {
  if (typeof window === 'undefined') return;
  const safePath = pathname || '/';
  trackEvent('page_view', {
    page_path: safePath,
    page_location: `${window.location.origin}${safePath}`,
    page_title: title || document.title,
  });
}

export function trackGlobePortSelect(
  portId: string,
  portName: string,
  portKind: string,
  division: string
): void {
  trackEvent('select_port', {
    port_id: portId,
    port_name: portName,
    port_kind: portKind,
    division,
  });
}

export function trackGlobeFilter(division: string): void {
  trackEvent('globe_filter', {
    division,
  });
}

export function trackGlobeCta(
  action: 'launch_rfq' | 'register_supply' | 'prefill_ai_intake',
  portName: string,
  role?: 'Buyer' | 'Seller'
): void {
  trackEvent(action === 'prefill_ai_intake' ? 'use_globe_ai_intake' : 'click_globe_cta', {
    cta_action: action,
    port_name: portName,
    user_role: role,
  });
}

export function trackAiIntake(
  commodity: string,
  hsCode: string,
  source: 'hero' | 'globe'
): void {
  trackEvent('use_ai_intake', {
    commodity,
    hs_code: hsCode,
    source,
  });
}

export function trackAuthEvent(
  event: 'sign_up' | 'login',
  role: 'Buyer' | 'Seller' | 'Operator',
  method: 'email' | 'google'
): void {
  trackEvent(event, {
    method,
    user_role: role,
  });
}

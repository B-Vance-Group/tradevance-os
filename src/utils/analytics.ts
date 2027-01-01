declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export const GA_MEASUREMENT_ID = 'G-HZBGYLQBN4';

let initialized = false;

function ensureGtagInitialized(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  if (initialized) return typeof window.gtag === 'function';

  initialized = true;
  try {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag(..._args: unknown[]) {
      // Push the native Arguments object so gtag.js processes queued calls properly
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer!.push(arguments);
    };

    window.gtag('js', new Date());

    // Route hits strictly to the standalone Tradevance OS GA4 property (G-HZBGYLQBN4)
    // and isolate cookies to os.tradevanceglobal.com with a dedicated prefix.
    const host = window.location.hostname;
    const isCustomSubdomain = host === 'os.tradevanceglobal.com';

    window.gtag('config', GA_MEASUREMENT_ID, {
      send_page_view: false,
      site_property: 'tradevance_os',
      app_name: 'Tradevance OS',
      cookie_domain: isCustomSubdomain ? 'os.tradevanceglobal.com' : 'none',
      cookie_prefix: 'tvos',
      cookie_flags:
        window.location.protocol === 'https:' ? 'SameSite=Lax;Secure' : 'SameSite=Lax',
    });

    if (!document.getElementById('tvos-gtag-script')) {
      const script = document.createElement('script');
      script.id = 'tvos-gtag-script';
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_MEASUREMENT_ID)}`;
      document.head.appendChild(script);
    }

    return true;
  } catch {
    return false;
  }
}

export function initAnalytics(): void {
  ensureGtagInitialized();
}

export function trackEvent(
  eventName: string,
  params?: Record<string, string | number | boolean | undefined>
): void {
  if (!ensureGtagInitialized() || typeof window.gtag !== 'function') return;
  try {
    window.gtag('event', eventName, {
      send_to: GA_MEASUREMENT_ID,
      site_property: 'tradevance_os',
      ...params,
    });
  } catch {
    // Ignore analytics transport errors (e.g. ad-blockers)
  }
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

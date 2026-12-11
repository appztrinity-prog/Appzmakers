import { useEffect, useRef, useImperativeHandle, forwardRef, useState } from 'react';

const TURNSTILE_SCRIPT_SRC =
  'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

/**
 * Reusable Cloudflare Turnstile Human Verification Component (Managed mode).
 *
 * Props:
 * - onVerify: (token: string) => void  (called when verification succeeds)
 * - onExpire: () => void               (called when token expires)
 * - onError: (errCode?: string) => void (called on challenge failure)
 * - theme: 'auto' | 'light' | 'dark'   (defaults to 'auto')
 * - size: 'normal' | 'compact' | 'flexible' (defaults to 'normal')
 * - className: optional css container classes
 *
 * Exposes ref methods:
 * - ref.current.reset(): resets the widget for a retry
 */
const HumanVerification = forwardRef(function HumanVerification(
  {
    onVerify,
    onExpire,
    onError,
    theme = 'auto',
    size = 'normal',
    className = 'my-4',
  },
  ref
) {
  const containerRef = useRef(null);
  const widgetIdRef = useRef(null);
  const [loadError, setLoadError] = useState(false);

  // Store callbacks in refs so changing callback identities never triggers re-rendering or infinite effect loops
  const onVerifyRef = useRef(onVerify);
  const onExpireRef = useRef(onExpire);
  const onErrorRef = useRef(onError);

  useEffect(() => {
    onVerifyRef.current = onVerify;
    onExpireRef.current = onExpire;
    onErrorRef.current = onError;
  });

  const siteKey =
    import.meta.env.VITE_TURNSTILE_SITE_KEY ||
    '1x00000000000000000000AA'; // Cloudflare test managed key fallback

  // Expose reset() via ref
  useImperativeHandle(ref, () => ({
    reset: () => {
      try {
        if (
          window.turnstile &&
          typeof window.turnstile.reset === 'function' &&
          widgetIdRef.current !== null &&
          widgetIdRef.current !== undefined
        ) {
          window.turnstile.reset(widgetIdRef.current);
        }
      } catch (err) {
        console.warn('Turnstile reset error:', err);
      }
    },
  }));

  useEffect(() => {
    let isMounted = true;
    let pollInterval = null;

    const renderWidget = () => {
      if (!isMounted || !containerRef.current) return;
      if (!window.turnstile || typeof window.turnstile.render !== 'function') return;

      // Prevent duplicate rendering in the same container
      if (widgetIdRef.current !== null) return;

      try {
        const id = window.turnstile.render(containerRef.current, {
          sitekey: siteKey,
          theme,
          size,
          callback: (token) => {
            if (isMounted && onVerifyRef.current) {
              onVerifyRef.current(token);
            }
          },
          'expired-callback': () => {
            if (isMounted && onExpireRef.current) {
              onExpireRef.current();
            }
          },
          'error-callback': (code) => {
            if (isMounted && onErrorRef.current) {
              onErrorRef.current(code);
            }
          },
        });
        widgetIdRef.current = id;
      } catch (err) {
        console.warn('Failed to render Turnstile widget:', err);
        if (isMounted) {
          setLoadError(true);
        }
      }
    };

    const initTurnstile = () => {
      if (!isMounted) return;

      if (window.turnstile && typeof window.turnstile.render === 'function') {
        renderWidget();
        return;
      }

      // Check if Turnstile script is already present in document
      let script = document.querySelector(
        'script[src*="challenges.cloudflare.com/turnstile"]'
      );

      if (!script) {
        script = document.createElement('script');
        script.src = TURNSTILE_SCRIPT_SRC;
        script.async = true;
        script.defer = true;
        script.onerror = () => {
          if (isMounted) setLoadError(true);
        };
        document.head.appendChild(script);
      }

      // Poll until window.turnstile.render is ready
      let elapsed = 0;
      pollInterval = setInterval(() => {
        elapsed += 100;
        if (window.turnstile && typeof window.turnstile.render === 'function') {
          if (pollInterval) {
            clearInterval(pollInterval);
            pollInterval = null;
          }
          renderWidget();
        } else if (elapsed > 10000) {
          if (pollInterval) {
            clearInterval(pollInterval);
            pollInterval = null;
          }
          if (isMounted) setLoadError(true);
        }
      }, 100);
    };

    initTurnstile();

    return () => {
      isMounted = false;
      if (pollInterval) {
        clearInterval(pollInterval);
        pollInterval = null;
      }
      if (
        window.turnstile &&
        typeof window.turnstile.remove === 'function' &&
        widgetIdRef.current !== null &&
        widgetIdRef.current !== undefined
      ) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {
          /* ignore */
        }
        widgetIdRef.current = null;
      }
    };
  }, [siteKey, theme, size]);

  return (
    <div className={`turnstile-container flex flex-col items-center sm:items-start ${className}`}>
      <div ref={containerRef} className="min-h-[65px]" />
      {loadError && (
        <p className="mt-1 text-xs text-rose-500">
          Security verification could not be loaded. Please check your internet connection or ad-blocker.
        </p>
      )}
    </div>
  );
});

export default HumanVerification;

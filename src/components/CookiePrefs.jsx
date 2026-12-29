import { useCallback, useEffect, useId, useRef, useState } from 'react';

const STORAGE_KEY = 'discord-cookie-prefs-v1';

const CATEGORIES = [
  {
    key: 'necessary',
    title: 'Strictly Necessary Cookies',
    body: 'Required to keep Discord secure, remember your choices, and provide core site features. These cookies are always active.',
    locked: true,
  },
  {
    key: 'functional',
    title: 'Functional Cookies',
    body: 'Help us remember your preferences, like your language, so the site feels familiar every time you visit.',
  },
  {
    key: 'performance',
    title: 'Performance Cookies',
    body: 'Let us count visits and see how people move around the site so we can keep improving the experience.',
  },
  {
    key: 'targeting',
    title: 'Targeting & Advertising Cookies',
    body: 'Used to measure which campaigns bring people to Discord and to show more relevant messages.',
  },
];

const DEFAULT_PREFS = {
  necessary: true,
  functional: true,
  performance: true,
  targeting: false,
};

function readPrefs() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        return {
          necessary: true,
          functional: !!parsed.functional,
          performance: !!parsed.performance,
          targeting: !!parsed.targeting,
        };
      }
    }
  } catch {
    /* ignore malformed storage */
  }
  return { ...DEFAULT_PREFS };
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';

export default function CookiePrefs({ open, onClose, onSaved }) {
  const [prefs, setPrefs] = useState(readPrefs);
  const panelRef = useRef(null);
  const closeBtnRef = useRef(null);
  const restoreRef = useRef(null);
  const titleId = useId();

  // Re-sync with stored preferences each time the panel opens.
  useEffect(() => {
    if (open) setPrefs(readPrefs());
  }, [open]);

  const persist = useCallback(
    (next) => {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        /* storage may be unavailable */
      }
      onSaved?.(next);
      onClose?.();
    },
    [onClose, onSaved]
  );

  // Scroll lock, initial focus, Escape, focus trap, focus restore.
  useEffect(() => {
    if (!open) return undefined;
    restoreRef.current = document.activeElement;
    const html = document.documentElement;
    const prevOverflow = html.style.overflow;
    html.style.overflow = 'hidden';
    const timer = window.setTimeout(() => closeBtnRef.current?.focus({ preventScroll: true }), 30);

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose?.();
        return;
      }
      if (e.key !== 'Tab') return;
      const root = panelRef.current;
      if (!root) return;
      const nodes = Array.from(root.querySelectorAll(FOCUSABLE)).filter(
        (el) => !el.disabled && el.offsetParent !== null
      );
      if (!nodes.length) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (e.shiftKey && (document.activeElement === first || !root.contains(document.activeElement))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown, true);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('keydown', onKeyDown, true);
      html.style.overflow = prevOverflow;
      const target = restoreRef.current;
      if (target && typeof target.focus === 'function' && document.contains(target)) {
        target.focus({ preventScroll: true });
      }
    };
  }, [open, onClose]);

  if (!open) return null;

  const toggle = (key) => setPrefs((cur) => ({ ...cur, [key]: !cur[key] }));

  return (
    <div className="cookie-root" role="presentation">
      <div className="cookie-backdrop" aria-hidden="true" onClick={() => onClose?.()} />
      <div
        className="cookie-panel"
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        data-testid="cookie-panel"
      >
        <div className="cookie-head">
          <div>
            <p className="cookie-eyebrow">Privacy &amp; Cookies</p>
            <h2 id={titleId} className="cookie-title">
              Cookie Preferences
            </h2>
          </div>
          <button
            type="button"
            ref={closeBtnRef}
            className="cookie-close"
            aria-label="Close cookie preferences"
            onClick={() => onClose?.()}
          >
            <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
              <path
                d="m3 3 10 10M13 3 3 13"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        <p className="cookie-intro">
          We use cookies to keep Discord running, remember your preferences, and understand how the
          site is used. Choose which categories you are happy to share. Read more in our{' '}
          <a href="https://discord.com/privacy" target="_blank" rel="noreferrer noopener">
            Privacy Policy
          </a>
          .
        </p>

        <ul className="cookie-list">
          {CATEGORIES.map((cat) => {
            const inputId = `cookie-${cat.key}`;
            const checked = cat.locked ? true : !!prefs[cat.key];
            return (
              <li className="cookie-item" key={cat.key}>
                <div className="cookie-item-copy">
                  <label className="cookie-item-title" htmlFor={inputId}>
                    {cat.title}
                  </label>
                  <p className="cookie-item-body" id={`${inputId}-desc`}>
                    {cat.body}
                  </p>
                </div>
                <label className={`cookie-switch${cat.locked ? ' is-locked' : ''}`}>
                  <input
                    id={inputId}
                    type="checkbox"
                    checked={checked}
                    disabled={cat.locked}
                    aria-describedby={`${inputId}-desc`}
                    onChange={() => !cat.locked && toggle(cat.key)}
                  />
                  <span className="cookie-switch-track" aria-hidden="true">
                    <span className="cookie-switch-thumb" />
                  </span>
                </label>
              </li>
            );
          })}
        </ul>

        <div className="cookie-actions">
          <button
            type="button"
            className="cookie-btn cookie-btn--ghost"
            onClick={() =>
              persist({ necessary: true, functional: false, performance: false, targeting: false })
            }
          >
            Reject All
          </button>
          <button
            type="button"
            className="cookie-btn cookie-btn--blurple"
            onClick={() => persist({ ...prefs, necessary: true })}
            data-testid="cookie-save"
          >
            Save Preferences
          </button>
          <button
            type="button"
            className="cookie-btn cookie-btn--blurple cookie-btn--solid"
            onClick={() =>
              persist({ necessary: true, functional: true, performance: true, targeting: true })
            }
          >
            Accept All
          </button>
        </div>
      </div>
    </div>
  );
}

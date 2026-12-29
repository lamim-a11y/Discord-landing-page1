import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  DISCORD,
  FOOTER_COLUMNS,
  LANGUAGES,
  SOCIAL_LINKS,
} from '../data/content.js';

const LOCALE_STORAGE_KEY = 'discord-locale-v1';

function readStoredLocale() {
  try {
    const stored = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    if (stored && LANGUAGES.some((l) => l.code === stored)) return stored;
  } catch {
    /* storage can be unavailable in private mode */
  }
  return 'en';
}

function ReplayIcon() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false">
      <path
        d="M3.2 8a4.8 4.8 0 1 0 1.5-3.5M3 2.2v2.9h2.9"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  Language selector (custom button + listbox)                        */
/* ------------------------------------------------------------------ */
function LanguageSelect({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  const buttonRef = useRef(null);
  const optionRefs = useRef([]);
  const listId = useId();
  const typeahead = useRef({ text: '', at: 0 });

  const selectedIndex = useMemo(
    () => Math.max(0, LANGUAGES.findIndex((l) => l.code === value)),
    [value]
  );
  const selected = LANGUAGES[selectedIndex] || LANGUAGES[0];

  const focusOption = useCallback((index) => {
    const total = LANGUAGES.length;
    const next = ((index % total) + total) % total;
    const node = optionRefs.current[next];
    if (node) {
      node.focus({ preventScroll: true });
      node.scrollIntoView({ block: 'nearest' });
    }
  }, []);

  const openList = useCallback(
    (index = selectedIndex) => {
      setOpen(true);
      window.requestAnimationFrame(() => focusOption(index));
    },
    [focusOption, selectedIndex]
  );

  const closeList = useCallback((restoreFocus = true) => {
    setOpen(false);
    if (restoreFocus) buttonRef.current?.focus({ preventScroll: true });
  }, []);

  const choose = useCallback(
    (index) => {
      const lang = LANGUAGES[index];
      if (!lang) return;
      onChange(lang.code);
      closeList(true);
    },
    [closeList, onChange]
  );

  // Outside click closes the list.
  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open]);

  const onButtonKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      openList(selectedIndex);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      openList(selectedIndex);
    } else if (e.key === 'Home') {
      e.preventDefault();
      openList(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      openList(LANGUAGES.length - 1);
    }
  };

  const onListKeyDown = (e) => {
    const current = optionRefs.current.findIndex((n) => n === document.activeElement);
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      focusOption(current + 1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      focusOption(current - 1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      focusOption(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      focusOption(LANGUAGES.length - 1);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      closeList(true);
    } else if (e.key === 'Tab') {
      setOpen(false);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (current >= 0) choose(current);
    } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      // Type-ahead: jump to the next language starting with the typed letter.
      const now = Date.now();
      if (now - typeahead.current.at > 700) typeahead.current.text = '';
      typeahead.current.text += e.key.toLocaleLowerCase();
      typeahead.current.at = now;
      const q = typeahead.current.text;
      const start = current >= 0 ? current : 0;
      for (let i = 0; i < LANGUAGES.length; i += 1) {
        const idx = (start + i) % LANGUAGES.length;
        if (LANGUAGES[idx].label.toLocaleLowerCase().startsWith(q)) {
          focusOption(idx);
          break;
        }
      }
    }
  };

  return (
    <div className="lang-select" ref={wrapRef}>
      <button
        type="button"
        ref={buttonRef}
        className={`lang-select-btn${open ? ' is-open' : ''}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={`Language: ${selected.label}`}
        onClick={() => (open ? closeList(false) : openList(selectedIndex))}
        onKeyDown={onButtonKeyDown}
        data-testid="language-button"
      >
        <span className="lang-select-value">{selected.label}</span>
        <img
          className="lang-select-chevron"
          src="/assets/images/chevron-down.svg"
          alt=""
          aria-hidden="true"
          width="24"
          height="24"
          draggable="false"
        />
      </button>

      {open ? (
        <ul
          id={listId}
          className="lang-select-list"
          role="listbox"
          aria-label="Choose a language"
          aria-activedescendant={`${listId}-opt-${selected.code}`}
          tabIndex={-1}
          onKeyDown={onListKeyDown}
        >
          {LANGUAGES.map((lang, i) => {
            const isSelected = lang.code === value;
            return (
              <li
                key={lang.code}
                id={`${listId}-opt-${lang.code}`}
                ref={(node) => {
                  optionRefs.current[i] = node;
                }}
                role="option"
                aria-selected={isSelected}
                tabIndex={-1}
                className={`lang-select-option${isSelected ? ' is-selected' : ''}`}
                onClick={() => choose(i)}
                onMouseDown={(e) => e.preventDefault()}
              >
                <span>{lang.label}</span>
                {isSelected ? (
                  <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false">
                    <path
                      d="M2.5 8.5 6.2 12l7.3-8"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                ) : null}
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Link renderer (anchors + "Cookie Settings" action)                 */
/* ------------------------------------------------------------------ */
function FooterLink({ link, className, onOpenCookieSettings }) {
  if (link.action === 'cookie-settings') {
    return (
      <button
        type="button"
        className={`${className} footer-link--action`}
        onClick={() => onOpenCookieSettings?.()}
        data-testid="cookie-settings-link"
      >
        {link.label}
      </button>
    );
  }
  return (
    <a className={className} href={link.href}>
      {link.label}
    </a>
  );
}

function SocialLinks({ className = '' }) {
  return (
    <ul className={`footer-social ${className}`.trim()} aria-label="Discord on social media">
      {SOCIAL_LINKS.map((social) => (
        <li key={social.label}>
          <a
            className="footer-social-link"
            href={social.href}
            aria-label={social.label}
            target="_blank"
            rel="noreferrer noopener"
          >
            <img
              src={social.icon}
              alt=""
              aria-hidden="true"
              width="24"
              height="25"
              draggable="false"
              loading="lazy"
            />
          </a>
        </li>
      ))}
    </ul>
  );
}

/* ------------------------------------------------------------------ */
/*  Mobile accordion column                                            */
/* ------------------------------------------------------------------ */
function FooterAccordion({ column, open, onToggle, onOpenCookieSettings }) {
  const panelId = `footer-panel-${column.title.toLowerCase()}`;
  const btnId = `${panelId}-button`;
  return (
    <div className={`footer-acc${open ? ' is-open' : ''}`}>
      <button
        type="button"
        id={btnId}
        className="footer-acc-trigger"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={onToggle}
      >
        <span>{column.title}</span>
        <img
          className="footer-acc-chevron"
          src="/assets/images/chevron-footer.svg"
          alt=""
          aria-hidden="true"
          width="16"
          height="20"
          draggable="false"
        />
      </button>
      <div id={panelId} className="footer-acc-panel" role="region" aria-labelledby={btnId} hidden={!open}>
        <ul className="footer-acc-links">
          {column.links.map((link) => (
            <li key={link.label}>
              <FooterLink
                link={link}
                className="footer-acc-link"
                onOpenCookieSettings={onOpenCookieSettings}
              />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Footer                                                             */
/* ------------------------------------------------------------------ */
export default function Footer({ onReplayIntro, onOpenCookieSettings }) {
  const [locale, setLocale] = useState(readStoredLocale);
  const [openAccordion, setOpenAccordion] = useState(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
    } catch {
      /* ignore storage failures */
    }
    document.documentElement.lang = locale === 'en-GB' ? 'en-GB' : locale;
  }, [locale]);

  return (
    <footer className="footer" data-testid="footer">
      <div className="footer-container">
        <div className="footer-grid">
          {/* Left column: logo, language, social (desktop) */}
          <div className="footer-left">
            <a className="footer-logo" href={DISCORD.home} aria-label="Discord Home">
              <img
                src="/assets/images/discord-symbol.svg"
                alt=""
                aria-hidden="true"
                width="59"
                height="44"
                draggable="false"
              />
            </a>

            <p className="footer-label footer-label--language" id="footer-language-label">
              Language
            </p>
            <div className="footer-lang-wrap">
              <LanguageSelect value={locale} onChange={setLocale} />
            </div>

            <p className="footer-label footer-social-label">Social</p>
            <SocialLinks className="footer-social--desktop" />

            <button
              type="button"
              className="footer-replay"
              onClick={() => onReplayIntro?.()}
              data-testid="replay-intro"
            >
              <ReplayIcon />
              <span>Replay intro</span>
            </button>
          </div>

          {/* Desktop / tablet link columns */}
          <nav className="footer-cols" aria-label="Footer">
            {FOOTER_COLUMNS.map((column) => (
              <div className="footer-col" key={column.title}>
                <h3 className="footer-col-title">{column.title}</h3>
                <ul className="footer-col-links">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <FooterLink
                        link={link}
                        className="footer-col-link"
                        onOpenCookieSettings={onOpenCookieSettings}
                      />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <div className="footer-social-touch">
              <p className="footer-label footer-social-label">Social</p>
              <SocialLinks />
            </div>
          </nav>

          {/* Mobile: "Menu" accordions */}
          <div className="footer-accordions">
            <p className="footer-menu-title">Menu</p>
            {FOOTER_COLUMNS.map((column) => (
              <FooterAccordion
                key={column.title}
                column={column}
                open={openAccordion === column.title}
                onToggle={() =>
                  setOpenAccordion((cur) => (cur === column.title ? null : column.title))
                }
                onOpenCookieSettings={onOpenCookieSettings}
              />
            ))}
          </div>

          <div className="footer-social-mobile">
            <p className="footer-label footer-social-label">Social</p>
            <SocialLinks />
          </div>
        </div>
      </div>

      <div className="footer-wordmark">
        <img
          src="/assets/images/discord-wordmark.svg"
          alt="Discord"
          draggable="false"
          loading="lazy"
        />
      </div>
    </footer>
  );
}

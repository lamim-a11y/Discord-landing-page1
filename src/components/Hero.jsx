import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { DISCORD, LINUX_FORMATS } from '../data/content.js';
import '../styles/hero.css';

const HERO_SUBTITLE =
  'Discord is great for playing games and chilling with friends, or even building a worldwide community. Customize your own space to talk, play, and hang out.';

const FORMAT_LABELS = {
  deb: 'Linux (.deb)',
  'tar.gz': 'Linux (.tar.gz)',
  rpm: 'Linux (.rpm)',
  'pkg.tar.zst': 'Linux (.pkg.tar.zst)',
};

function DownloadIcon() {
  return (
    <img
      className="cta-icon"
      src="/assets/images/download-arrow.svg"
      alt=""
      aria-hidden="true"
      width="24"
      height="24"
      draggable="false"
    />
  );
}

/* ------------------------------------------------------------------ */
/*  Linux format dropdown                                              */
/* ------------------------------------------------------------------ */
function LinuxDropdown({ label }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  const triggerRef = useRef(null);
  const itemRefs = useRef([]);
  const pendingFocus = useRef(null);
  const menuId = useId();

  const close = useCallback((restoreFocus = false) => {
    setOpen(false);
    if (restoreFocus) triggerRef.current?.focus({ preventScroll: true });
  }, []);

  // Move focus into the menu when it opens via keyboard.
  useEffect(() => {
    if (!open || !pendingFocus.current) return;
    const mode = pendingFocus.current;
    pendingFocus.current = null;
    const items = itemRefs.current.filter(Boolean);
    if (!items.length) return;
    items[mode === 'last' ? items.length - 1 : 0]?.focus({ preventScroll: true });
  }, [open]);

  // Outside click + Escape while open.
  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        close(true);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, close]);

  const openWithFocus = (mode) => {
    pendingFocus.current = mode;
    setOpen(true);
  };

  const onTriggerKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (open) itemRefs.current[0]?.focus();
      else openWithFocus('first');
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (open) itemRefs.current[itemRefs.current.length - 1]?.focus();
      else openWithFocus('last');
    } else if (e.key === 'Escape' && open) {
      e.preventDefault();
      close(true);
    }
  };

  const onMenuKeyDown = (e) => {
    const items = itemRefs.current.filter(Boolean);
    const index = items.indexOf(document.activeElement);
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      close(true);
      return;
    }
    if (e.key === 'Tab') {
      // let focus leave naturally; close after the tab moves out
      window.setTimeout(() => {
        if (!wrapRef.current?.contains(document.activeElement)) setOpen(false);
      }, 0);
      return;
    }
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault();
    let next = index;
    if (e.key === 'ArrowDown') next = index < 0 ? 0 : (index + 1) % items.length;
    if (e.key === 'ArrowUp') next = index <= 0 ? items.length - 1 : index - 1;
    if (e.key === 'Home') next = 0;
    if (e.key === 'End') next = items.length - 1;
    items[next]?.focus({ preventScroll: true });
  };

  return (
    <div
      className="cta-dropdown"
      ref={wrapRef}
      onBlur={(e) => {
        if (open && !wrapRef.current?.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <button
        type="button"
        ref={triggerRef}
        className={`cta-btn cta-btn--white cta-dropdown-trigger${open ? ' is-open' : ''}`}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        data-testid="hero-download"
        onClick={() => setOpen((v) => !v)}
        onKeyDown={onTriggerKeyDown}
      >
        <DownloadIcon />
        <span>{label}</span>
        <svg
          className={`cta-caret${open ? ' is-open' : ''}`}
          viewBox="0 0 16 16"
          width="14"
          height="14"
          aria-hidden="true"
          focusable="false"
        >
          <path d="M3.5 6 8 10.5 12.5 6" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {open ? (
        <div
          id={menuId}
          className="cta-menu"
          role="menu"
          aria-label="Choose a Linux download format"
          onKeyDown={onMenuKeyDown}
        >
          {LINUX_FORMATS.map((format, i) => (
            <a
              key={format}
              ref={(node) => {
                itemRefs.current[i] = node;
              }}
              className="cta-menu-item"
              role="menuitem"
              href={DISCORD.linuxFormat(format)}
              tabIndex={-1}
              onClick={() => setOpen(false)}
            >
              <span className="cta-menu-label">{FORMAT_LABELS[format] || format}</span>
              <svg className="cta-menu-arrow" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
                <path d="M8 3v9M4 8.5 8 12.5 12 8.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>
          ))}
        </div>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Hero                                                               */
/* ------------------------------------------------------------------ */
export default function Hero({ platform }) {
  const hero = platform.hero;
  const isStore = hero.kind === 'store';

  return (
    <section className="hero" aria-labelledby="hero-title" data-testid="hero">
      <img
        className="hero-decor hero-crown"
        src="/assets/images/hero-crown.webp"
        alt=""
        aria-hidden="true"
        draggable="false"
      />

      <div className="container-hero">
        <div className="hero-layout">
          <div className="hero-text">
            <div className="hero-title-mask">
              <h1 id="hero-title" className="hero-title">
                Group chat that’s all fun &amp; games
              </h1>
            </div>
            <div className="hero-subtitle">
              <p>{HERO_SUBTITLE}</p>
            </div>
          </div>

          <div className="hero-art">
            <img
              className="hero-decor hero-star"
              src="/assets/images/hero-star-blur.webp"
              alt=""
              aria-hidden="true"
              draggable="false"
            />
            <div className="home-image">
              <div
                className="home-image-static"
                role="img"
                aria-label="Discord open on a desktop monitor and a phone, surrounded by friends hanging out, playing games and chatting"
              >
                <img className="hero-girl" src="/assets/images/hero-character.webp" alt="" aria-hidden="true" draggable="false" />
                <img className="hero-wumpus" src="/assets/images/hero-wumpus.webp" alt="" aria-hidden="true" draggable="false" />
                <img className="hero-wumpus-pl" src="/assets/images/hero-wumpus-pl.webp" alt="" aria-hidden="true" draggable="false" />
                <div className="hero-clyde" aria-hidden="true">
                  <img className="clyde-img" src="/assets/images/hero-clyde.webp" alt="" draggable="false" />
                  <img className="clyde-shadow" src="/assets/images/hero-clyde-shadow.webp" alt="" draggable="false" />
                </div>
              </div>
              <img
                className="hero-mobile-img"
                src="/assets/images/hero-mobile.webp"
                alt="Discord open on a desktop monitor and a phone, surrounded by friends hanging out, playing games and chatting"
                draggable="false"
              />
            </div>
          </div>
        </div>

        <div className="hero-cta" id="landing-cta">
          {isStore ? (
            <a
              className="cta-btn cta-btn--white cta-btn--store"
              href={hero.href}
              data-testid="hero-download"
            >
              <DownloadIcon />
              <span>{hero.label}</span>
            </a>
          ) : (
            <>
              {hero.dropdown ? (
                <LinuxDropdown label={hero.label} />
              ) : (
                <a className="cta-btn cta-btn--white" href={hero.href} data-testid="hero-download">
                  <DownloadIcon />
                  <span>{hero.label}</span>
                </a>
              )}
              <a className="cta-btn cta-btn--blurple" href={DISCORD.app} data-testid="hero-open-browser">
                Open Discord in your browser
              </a>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

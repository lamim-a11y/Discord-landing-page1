import { useEffect, useRef, useState } from 'react';
import { DISCORD, DRAWER_PANELS, NAV_ITEMS } from '../data/content.js';

const FOCUSABLE =
  'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])';

function DrawerChevron({ open }) {
  return (
    <span className={`drawer-chevron${open ? ' is-open' : ''}`} aria-hidden="true">
      <img src="/assets/images/chevron-down.svg" alt="" width="16" height="16" draggable="false" />
    </span>
  );
}

function DrawerAccordion({ item, open, onToggle, panelId }) {
  const def = DRAWER_PANELS[item.menu];
  return (
    <li className={`drawer-item drawer-item--accordion${open ? ' is-open' : ''}`}>
      <button
        type="button"
        className="drawer-trigger"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={onToggle}
      >
        <span>{item.label}</span>
        <DrawerChevron open={open} />
      </button>
      {open ? (
        <div className="drawer-sub" id={panelId} data-drawer-panel={item.menu}>
          <a className="drawer-sub-title" href={def.titleHref}>
            {item.label}
          </a>
          {def.sections.map((section) => (
            <div className="drawer-sub-section" key={section.title}>
              <p className="drawer-sub-heading">{section.title}</p>
              <ul className="drawer-sub-links">
                {section.links.map((link) => (
                  <li key={link.label}>
                    <a href={link.href}>{link.label}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      ) : null}
    </li>
  );
}

export default function MobileDrawer({ open, onClose, platform }) {
  const [openPanel, setOpenPanel] = useState(null);
  const panelRef = useRef(null);
  const closeBtnRef = useRef(null);
  const restoreFocusRef = useRef(null);

  // Reset accordion each time the drawer opens + lock scroll + focus mgmt
  useEffect(() => {
    if (!open) return undefined;
    setOpenPanel(null);
    restoreFocusRef.current = document.activeElement;
    const html = document.documentElement;
    const prevOverflow = html.style.overflow;
    html.style.overflow = 'hidden';

    const timer = window.setTimeout(() => closeBtnRef.current?.focus({ preventScroll: true }), 30);

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== 'Tab') return;
      const root = panelRef.current;
      if (!root) return;
      const nodes = Array.from(root.querySelectorAll(FOCUSABLE)).filter(
        (el) => el.offsetParent !== null || el === document.activeElement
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
      const target = restoreFocusRef.current;
      if (target && typeof target.focus === 'function' && document.contains(target)) {
        target.focus({ preventScroll: true });
      }
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="drawer-root" role="dialog" aria-modal="true" aria-label="Site menu">
      <div className="drawer-backdrop" onClick={onClose} aria-hidden="true" />
      <aside className="drawer-panel" id="mobile-drawer" ref={panelRef}>
        <div className="drawer-head">
          <a className="drawer-logo" href={DISCORD.home} aria-label="Discord Home" onClick={onClose}>
            <img src="/assets/images/discord-symbol.svg" alt="Discord" width="51" height="40" draggable="false" />
          </a>
          <button
            type="button"
            ref={closeBtnRef}
            className="drawer-close"
            aria-label="Close menu"
            onClick={onClose}
            data-testid="drawer-close"
          >
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
              <path
                d="M6 6l12 12M18 6 6 18"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        <nav className="drawer-nav" aria-label="Mobile primary">
          <ul className="drawer-list">
            {NAV_ITEMS.map((item) => {
              if (!item.menu) {
                return (
                  <li className="drawer-item" key={item.label}>
                    <a className="drawer-link" href={item.href} onClick={onClose}>
                      {item.label}
                    </a>
                  </li>
                );
              }
              const panelId = `drawer-panel-${item.menu}`;
              const isOpen = openPanel === item.menu;
              return (
                <DrawerAccordion
                  key={item.label}
                  item={item}
                  open={isOpen}
                  panelId={panelId}
                  onToggle={() => setOpenPanel((cur) => (cur === item.menu ? null : item.menu))}
                />
              );
            })}
          </ul>
        </nav>

        <div className="drawer-actions">
          <a className="drawer-login" href={DISCORD.login}>
            Log In
          </a>
          <a className="drawer-cta" href={platform.drawer.href} data-testid="drawer-download">
            {platform.drawer.label}
          </a>
        </div>
      </aside>
    </div>
  );
}

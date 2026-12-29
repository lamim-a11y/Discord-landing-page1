import { useCallback, useEffect, useRef, useState } from 'react';
import { DISCORD, NAV_ITEMS, NAV_DROPDOWNS } from '../data/content.js';
import MobileDrawer from './MobileDrawer.jsx';
import '../styles/header.css';

const DESKTOP_QUERY = '(min-width: 992px)';

function ExternalArrow() {
  return (
    <svg className="ext-arrow" viewBox="0 0 12 12" width="11" height="11" aria-hidden="true" focusable="false">
      <path
        d="M3 9 9 3M4.2 3H9v4.8"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function DropdownPanel({ item, panelRef, onKeyDown, onNavigate }) {
  const def = NAV_DROPDOWNS[item.menu];
  const panelId = `nav-panel-${item.menu}`;
  return (
    <div
      id={panelId}
      ref={panelRef}
      className={`nav-panel nav-panel--${item.menu} nav-panel--${def.layout}`}
      style={{ width: `${def.panelWidth}px`, marginLeft: `${-def.panelWidth / 2}px` }}
      role="menu"
      aria-label={`${item.label} menu`}
      onKeyDown={onKeyDown}
    >
      <div className="nav-panel-groups">
        {def.groups.map((group) => (
          <div className="nav-group" key={group.title}>
            <h3 className="nav-group-title">{group.title}</h3>
            <ul className="nav-group-links" role="none">
              {group.links.map((link) => (
                <li key={link.label} role="none">
                  <a className="nav-group-link" role="menuitem" href={link.href} onClick={onNavigate}>
                    {link.label}
                    {link.external ? <ExternalArrow /> : null}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <img
        className={`nav-panel-decor nav-panel-decor--${def.decor.className}`}
        src={def.decor.src}
        alt=""
        aria-hidden="true"
        draggable="false"
      />
    </div>
  );
}

export default function Header({ platform, drawerOpen, setDrawerOpen }) {
  const [scrolled, setScrolled] = useState(false);
  const [openMenu, setOpenMenu] = useState(null);
  const headerRef = useRef(null);
  const triggerRefs = useRef({});
  const panelRefs = useRef({});
  const openTimer = useRef(0);
  const closeTimer = useRef(0);
  const pendingFocus = useRef(null);

  const clearTimers = useCallback(() => {
    window.clearTimeout(openTimer.current);
    window.clearTimeout(closeTimer.current);
  }, []);

  // ------------------------------------------------------------ scroll state
  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      const next = window.scrollY > 40;
      setScrolled(next);
      if (next) setOpenMenu(null);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    read();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  // ------------------------------------------------------- close on desktop switch
  useEffect(() => {
    const mq = window.matchMedia(DESKTOP_QUERY);
    const onChange = (e) => {
      if (e.matches) setDrawerOpen(false);
      else setOpenMenu(null);
    };
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, [setDrawerOpen]);

  // --------------------------------------------------------- keyboard focus in panels
  useEffect(() => {
    if (!openMenu || !pendingFocus.current) return;
    const mode = pendingFocus.current;
    pendingFocus.current = null;
    const panel = panelRefs.current[openMenu];
    if (!panel) return;
    const links = panel.querySelectorAll('a[href]');
    if (!links.length) return;
    const target = mode === 'last' ? links[links.length - 1] : links[0];
    target.focus({ preventScroll: true });
  }, [openMenu]);

  useEffect(() => () => clearTimers(), [clearTimers]);

  const closeAndRestoreFocus = useCallback(
    (key) => {
      clearTimers();
      setOpenMenu(null);
      const trigger = triggerRefs.current[key];
      if (trigger) trigger.focus({ preventScroll: true });
    },
    [clearTimers]
  );

  const toggleMenu = (key) => {
    clearTimers();
    setOpenMenu((cur) => (cur === key ? null : key));
  };

  const handleTriggerKeyDown = (e, key) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      clearTimers();
      if (openMenu === key) {
        const first = panelRefs.current[key]?.querySelector('a[href]');
        first?.focus({ preventScroll: true });
      } else {
        pendingFocus.current = 'first';
        setOpenMenu(key);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      clearTimers();
      if (openMenu === key) {
        const links = panelRefs.current[key]?.querySelectorAll('a[href]') || [];
        links[links.length - 1]?.focus({ preventScroll: true });
      } else {
        pendingFocus.current = 'last';
        setOpenMenu(key);
      }
    } else if (e.key === 'Escape' && openMenu === key) {
      e.preventDefault();
      closeAndRestoreFocus(key);
    }
  };

  const handlePanelKeyDown = (e, key) => {
    const panel = panelRefs.current[key];
    if (!panel) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      closeAndRestoreFocus(key);
      return;
    }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp' && e.key !== 'Home' && e.key !== 'End') return;
    const links = Array.from(panel.querySelectorAll('a[href]'));
    if (!links.length) return;
    const index = links.indexOf(document.activeElement);
    e.preventDefault();
    let next = index;
    if (e.key === 'ArrowDown') next = index < 0 ? 0 : (index + 1) % links.length;
    if (e.key === 'ArrowUp') next = index <= 0 ? links.length - 1 : index - 1;
    if (e.key === 'Home') next = 0;
    if (e.key === 'End') next = links.length - 1;
    links[next].focus({ preventScroll: true });
  };

  const handleBlurCapture = (e, key) => {
    // Close when focus leaves the trigger + panel entirely (e.g. via Tab).
    const wrap = triggerRefs.current[key]?.closest('.nav-dropdown-wrap');
    if (wrap && !wrap.contains(e.relatedTarget)) {
      setOpenMenu((cur) => (cur === key ? null : cur));
    }
  };

  const onPointerEnterItem = (key) => (e) => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    if (scrolled || drawerOpen) return;
    window.clearTimeout(closeTimer.current);
    window.clearTimeout(openTimer.current);
    if (openMenu === key) return;
    openTimer.current = window.setTimeout(() => setOpenMenu(key), 30);
  };

  const onPointerLeaveItem = () => (e) => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    window.clearTimeout(openTimer.current);
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setOpenMenu(null), 140);
  };

  return (
    <>
      <header
        ref={headerRef}
        className={[
          'site-header',
          scrolled ? 'is-scrolled' : 'is-top',
          openMenu ? 'has-dropdown' : '',
          drawerOpen ? 'is-drawer-open' : '',
        ]
          .filter(Boolean)
          .join(' ')}
        data-scrolled={scrolled ? 'true' : 'false'}
        data-testid="site-header"
      >
        <div
          className="nav-blur"
          aria-hidden="true"
          onClick={() => {
            clearTimers();
            setOpenMenu(null);
          }}
        />

        <div className="nav-padding">
          <div className="nav-wrapper">
            <a className="nav-brand" href={DISCORD.home} aria-label="Discord Home">
              <img
                className="brand-logo brand-logo--white"
                src="/assets/images/logo-white.svg"
                alt="Discord"
                width="146"
                height="40"
                draggable="false"
              />
              <img
                className="brand-logo brand-logo--pill"
                src="/assets/images/logo-pill.svg"
                alt=""
                aria-hidden="true"
                width="146"
                height="40"
                draggable="false"
              />
            </a>

            <nav className="nav-menu-wrap" aria-label="Primary">
              <ul className="nav-menu">
                {NAV_ITEMS.map((item) => {
                  if (!item.menu) {
                    return (
                      <li key={item.label} className="nav-item">
                        <a className="nav-link" href={item.href}>
                          {item.label}
                        </a>
                      </li>
                    );
                  }
                  const isOpen = openMenu === item.menu;
                  return (
                    <li
                      key={item.label}
                      className="nav-item nav-dropdown-wrap"
                      onPointerEnter={onPointerEnterItem(item.menu)}
                      onPointerLeave={onPointerLeaveItem(item.menu)}
                      onBlurCapture={(e) => handleBlurCapture(e, item.menu)}
                    >
                      <button
                        type="button"
                        ref={(node) => {
                          triggerRefs.current[item.menu] = node;
                        }}
                        className={`nav-link nav-trigger${isOpen ? ' is-open' : ''}`}
                        aria-expanded={isOpen}
                        aria-haspopup="true"
                        aria-controls={`nav-panel-${item.menu}`}
                        onClick={() => toggleMenu(item.menu)}
                        onKeyDown={(e) => handleTriggerKeyDown(e, item.menu)}
                      >
                        {item.label}
                        <img
                          className="nav-chevron"
                          src="/assets/images/chevron-down.svg"
                          alt=""
                          aria-hidden="true"
                          width="16"
                          height="16"
                          draggable="false"
                        />
                      </button>
                      {isOpen ? (
                        <DropdownPanel
                          item={item}
                          panelRef={(node) => {
                            panelRefs.current[item.menu] = node;
                          }}
                          onKeyDown={(e) => handlePanelKeyDown(e, item.menu)}
                          onNavigate={() => {
                            clearTimers();
                            setOpenMenu(null);
                          }}
                        />
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="nav-actions">
              <a id="login" className="nav-login" href={DISCORD.login}>
                Log In
              </a>
              <button
                type="button"
                className="nav-burger"
                aria-label="Open menu"
                aria-expanded={drawerOpen}
                aria-controls="mobile-drawer"
                onClick={() => {
                  setOpenMenu(null);
                  setDrawerOpen(true);
                }}
              >
                <span className="nav-burger-lines" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <MobileDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} platform={platform} />
    </>
  );
}

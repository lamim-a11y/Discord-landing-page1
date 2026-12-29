import { useCallback, useEffect, useMemo, useState } from 'react';
import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import FeatureSections from './components/FeatureSection.jsx';
import Marquee from './components/Marquee.jsx';
import ClosingBanner from './components/ClosingBanner.jsx';
import Footer from './components/Footer.jsx';
import CookiePrefs from './components/CookiePrefs.jsx';
import Intro from './components/Intro.jsx';
import { detectPlatform, isReducedMotion } from './utils/platform.js';

const INTRO_SEEN_KEY = 'discord-intro-seen-v1';

function getInitialIntro() {
  if (typeof window === 'undefined') return { active: false, static: false, key: 0 };
  let seen = false;
  try {
    seen = window.sessionStorage.getItem(INTRO_SEEN_KEY) === '1';
  } catch {
    /* sessionStorage can be blocked */
  }
  if (seen || isReducedMotion()) return { active: false, static: false, key: 0 };
  return { active: true, static: false, key: 0 };
}

export default function App() {
  const platform = useMemo(() => detectPlatform(), []);
  const [intro, setIntro] = useState(getInitialIntro);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [cookieOpen, setCookieOpen] = useState(false);
  const [toast, setToast] = useState('');

  const handleIntroFinish = useCallback(() => {
    try {
      window.sessionStorage.setItem(INTRO_SEEN_KEY, '1');
    } catch {
      /* ignore */
    }
    setIntro((prev) => (prev.active ? { ...prev, active: false } : prev));
  }, []);

  const replayIntro = useCallback(() => {
    setDrawerOpen(false);
    setCookieOpen(false);
    setIntro((prev) => ({ active: true, static: isReducedMotion(), key: prev.key + 1 }));
  }, []);

  const handleCookiesSaved = useCallback(() => {
    setToast('Your cookie preferences have been saved.');
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(''), 4200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  return (
    <div className="page-wrapper" data-intro-active={intro.active ? 'true' : 'false'}>
      <div
        className="main-wrapper"
        {...(intro.active ? { inert: '', 'aria-hidden': 'true' } : {})}
      >
        <a className="skip-link" href="#main-content">
          Skip to main content
        </a>

        <Header platform={platform} drawerOpen={drawerOpen} setDrawerOpen={setDrawerOpen} />

        <main id="main-content" tabIndex={-1}>
          <Hero platform={platform} />
          <FeatureSections marquee={<Marquee />} />
          <ClosingBanner platform={platform} />
        </main>

        <Footer onReplayIntro={replayIntro} onOpenCookieSettings={() => setCookieOpen(true)} />
      </div>

      <CookiePrefs
        open={cookieOpen}
        onClose={() => setCookieOpen(false)}
        onSaved={handleCookiesSaved}
      />

      {intro.active ? (
        <Intro key={`intro-${intro.key}`} staticMode={intro.static} onFinish={handleIntroFinish} />
      ) : null}

      <div className="toast-region" role="status" aria-live="polite">
        {toast ? (
          <div className="toast" data-testid="toast">
            <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
              <path
                d="M2.5 8.5 6.2 12l7.3-8"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span>{toast}</span>
          </div>
        ) : null}
      </div>
    </div>
  );
}

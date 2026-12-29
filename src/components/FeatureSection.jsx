import { useEffect, useRef, useState } from 'react';
import { FEATURE_SECTIONS } from '../data/content.js';
import '../styles/sections.css';

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  useEffect(() => {
    if (!window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e) => setReduced(e.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);
  return reduced;
}

/* Cute pair of eyes peeking from behind the “See who's around” card.
   (Static stand-in for the official Lottie animation, which only plays on scroll.) */
function EyesDecor() {
  return (
    <svg
      className="decor decor-eyes"
      viewBox="0 0 150 132"
      role="presentation"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id="eyes-blob" cx="38%" cy="26%" r="82%">
          <stop offset="0%" stopColor="#fbf9ff" />
          <stop offset="45%" stopColor="#e2ddfb" />
          <stop offset="78%" stopColor="#b9b2ef" />
          <stop offset="100%" stopColor="#8f89dc" />
        </radialGradient>
        <linearGradient id="eyes-iris" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4b52b8" />
          <stop offset="100%" stopColor="#23286e" />
        </linearGradient>
        <radialGradient id="eyes-shadow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(20,16,80,0.35)" />
          <stop offset="100%" stopColor="rgba(20,16,80,0)" />
        </radialGradient>
      </defs>
      <ellipse cx="76" cy="120" rx="58" ry="9" fill="url(#eyes-shadow)" />
      <path
        d="M12 86 C 2 52, 30 15, 78 10 C 118 6, 146 34, 146 68 C 146 100, 116 120, 76 120 C 44 120, 20 108, 12 86 Z"
        fill="url(#eyes-blob)"
      />
      <ellipse cx="58" cy="60" rx="12" ry="21" fill="url(#eyes-iris)" />
      <ellipse cx="98" cy="60" rx="12" ry="21" fill="url(#eyes-iris)" />
      <ellipse cx="54" cy="51" rx="4.2" ry="6.4" fill="#d7dcff" opacity="0.85" />
      <ellipse cx="94" cy="51" rx="4.2" ry="6.4" fill="#d7dcef" opacity="0.85" />
      <path d="M30 92 C 48 108, 100 110, 126 90" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}

function SectionDecor({ index }) {
  switch (index) {
    case 2:
      return (
        <>
          <img
            className="decor decor-party-wumpus"
            src="/assets/images/party-wumpus.gif"
            alt=""
            aria-hidden="true"
            draggable="false"
            loading="lazy"
          />
          <div className="decor decor-egg" aria-hidden="true">
            <img src="/assets/images/egg.webp" alt="" draggable="false" loading="lazy" />
          </div>
        </>
      );
    case 3:
      return (
        <img
          className="decor decor-clyde-cube"
          src="/assets/images/clyde-cube.webp"
          alt=""
          aria-hidden="true"
          draggable="false"
          loading="lazy"
        />
      );
    case 4:
      return (
        <img
          className="decor decor-box"
          src="/assets/images/box.webp"
          alt=""
          aria-hidden="true"
          draggable="false"
          loading="lazy"
        />
      );
    case 5:
      return <EyesDecor />;
    case 6:
      return (
        <>
          <img
            className="decor decor-coin"
            src="/assets/images/s6-coin.webp"
            alt=""
            aria-hidden="true"
            draggable="false"
            loading="lazy"
          />
          <img
            className="decor decor-set"
            src="/assets/images/s6-set.webp"
            alt=""
            aria-hidden="true"
            draggable="false"
            loading="lazy"
          />
          <div className="decor-characters" aria-hidden="true">
            <div className="decor-characters-hunds">
              <img
                className="decor-characters-bot"
                src="/assets/images/s6-characters.png"
                alt=""
                draggable="false"
                loading="lazy"
              />
              <img
                className="decor-characters-woman"
                src="/assets/images/s6-woman.webp"
                alt=""
                draggable="false"
                loading="lazy"
              />
            </div>
            <img
              className="decor-characters-garfield"
              src="/assets/images/s6-garfield.webp"
              alt=""
              draggable="false"
              loading="lazy"
            />
          </div>
        </>
      );
    case 7:
      return (
        <img
          className="decor decor-plump"
          src="/assets/images/s7-plump.webp"
          alt=""
          aria-hidden="true"
          draggable="false"
          loading="lazy"
        />
      );
    default:
      return null;
  }
}

function FeatureSection({ section, reducedMotion }) {
  const { id, className, index, title, body, video, poster } = section;
  const videoRef = useRef(null);

  // Pause videos that are far outside the viewport to keep scrolling light.
  useEffect(() => {
    const el = videoRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            if (!reducedMotion) {
              const p = el.play();
              if (p && typeof p.catch === 'function') p.catch(() => {});
            }
          } else if (!el.paused) {
            el.pause();
          }
        });
      },
      { rootMargin: '200px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reducedMotion]);

  return (
    <section
      id={id}
      className={`feature-section feature-${className}`}
      aria-labelledby={`${id}-title`}
      data-testid={id}
    >
      <SectionDecor index={index} />
      <div className="container-huge">
        <div className="feature-card">
          <div className="feature-inner">
            <div className="feature-text">
              <h2 id={`${id}-title`} className="feature-title">
                {title}
              </h2>
              <p className="feature-body">{body}</p>
            </div>
            <div className="feature-media">
              <div className="feature-video-box">
                <video
                  ref={videoRef}
                  className="feature-video"
                  src={video}
                  poster={poster}
                  muted
                  loop
                  playsInline
                  autoPlay={!reducedMotion}
                  preload="metadata"
                  tabIndex={-1}
                  aria-label={`${title} — product demo video`}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function FeatureSections({ marquee }) {
  const reducedMotion = usePrefersReducedMotion();

  return (
    <>
      {FEATURE_SECTIONS.map((section) => (
        <div className="feature-group" key={section.id}>
          <FeatureSection section={section} reducedMotion={reducedMotion} />
          {section.index === 4 && marquee ? marquee : null}
        </div>
      ))}
    </>
  );
}

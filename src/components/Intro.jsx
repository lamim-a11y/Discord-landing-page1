import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createIntroAudio } from '../utils/introAudio.js';
import '../styles/intro.css';

/* ------------------------------------------------------------------ */
/*  Timeline (milliseconds) – the whole piece runs just over 6s        */
/* ------------------------------------------------------------------ */
export const INTRO_DURATION = 6050;

const T = {
  popStart: 380,
  popGap: 190,
  popDur: 430,
  pullStart: 1980,
  pairA: 2540,
  pairB: 2610,
  blobHold: 2960,
  convergeStart: 2960,
  centerMerge: 3460,
  morphStart: 3880,
  tileReveal: 4180,
  wordStart: 4440,
  holdEnd: 5580,
  fadeDur: 470,
};

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const lerp = (a, b, t) => a + (b - a) * t;
const easeOutBack = (p, c1 = 1.70158) => {
  const c3 = c1 + 1;
  const q = p - 1;
  return 1 + c3 * q * q * q + c1 * q * q;
};
const easeOutCubic = (p) => 1 - Math.pow(1 - p, 3);
const easeInCubic = (p) => p * p * p;
const easeInOutCubic = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
const easeInOutQuad = (p) => (p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2);
const travelEase = (q) => easeInCubic(q) * 0.58 + easeInOutCubic(q) * 0.42;

/* ------------------------------------------------------------------ */
/*  Icons – hand-drawn, monochrome line glyphs                         */
/* ------------------------------------------------------------------ */
function GamepadIcon() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <path d="M21.5 22.5h21a14 14 0 0 1 13.6 17.4l-2.2 8.8a5.9 5.9 0 0 1-10.4 2.4L38.8 46H25.2l-4.7 5.1a5.9 5.9 0 0 1-10.4-2.4l-2.2-8.8A14 14 0 0 1 21.5 22.5Z" />
      <path d="M20.5 30.5v11M15 36h11" />
      <circle cx="42" cy="33.5" r="2.3" fill="#fff" stroke="none" />
      <circle cx="47" cy="38.5" r="2.3" fill="#fff" stroke="none" />
    </svg>
  );
}

function ChatIcon() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <path d="M13 12h38a7 7 0 0 1 7 7v20a7 7 0 0 1-7 7H31l-11 9v-9h-7a7 7 0 0 1-7-7V19a7 7 0 0 1 7-7Z" />
      <circle cx="21" cy="29" r="2.6" fill="#fff" stroke="none" />
      <circle cx="32" cy="29" r="2.6" fill="#fff" stroke="none" />
      <circle cx="43" cy="29" r="2.6" fill="#fff" stroke="none" />
    </svg>
  );
}

function MicIcon() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <rect x="23.5" y="6.5" width="17" height="30" rx="8.5" />
      <path d="M13.5 29.5a18.5 18.5 0 0 0 37 0" />
      <path d="M32 48v9.5M21.5 57.5h21" />
    </svg>
  );
}

function VideoIcon() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <rect x="5.5" y="15" width="36" height="34" rx="9" />
      <path d="M41.5 27.2 57 18.6v26.8l-15.5-8.6" />
      <circle cx="18.5" cy="32" r="3" fill="#fff" stroke="none" />
    </svg>
  );
}

function FriendsIcon() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <circle cx="23" cy="20.5" r="8.5" />
      <circle cx="43.5" cy="24" r="6.5" />
      <path d="M6 51.5c0-9.4 7.6-15.5 17-15.5s17 6.1 17 15.5" />
      <path d="M45 38.5c7.3.8 12.5 5.7 12.5 12.5" />
    </svg>
  );
}

const ICONS = [
  { key: 'gamepad', label: 'Gaming', Icon: GamepadIcon },
  { key: 'chat', label: 'Chat', Icon: ChatIcon },
  { key: 'mic', label: 'Voice', Icon: MicIcon },
  { key: 'video', label: 'Video', Icon: VideoIcon },
  { key: 'friends', label: 'Friends', Icon: FriendsIcon },
];

const PAIR = { 0: 'A', 1: 'A', 3: 'B', 4: 'B' };

/* ------------------------------------------------------------------ */
/*  Layout math                                                        */
/* ------------------------------------------------------------------ */
function computeLayout(w, h) {
  const narrow = w < 680;
  const cx = w / 2;
  const cy = h / 2 - (narrow ? h * 0.035 : h * 0.04);
  const tile = Math.round(Math.min(140, Math.max(88, Math.min(w, h) * 0.18)));
  const wordH = tile * 0.44;
  const tileGap = tile * 0.27;
  const lockupH = tile + tileGap + wordH;
  // Blob mass converges on the tile's final centre (lockup is vertically centred on cy).
  const merge = { x: 0, y: -lockupH / 2 + tile / 2 };

  let pts;
  const size = narrow
    ? Math.min(82, Math.max(54, w * 0.15))
    : Math.min(102, Math.max(74, Math.min(w, h) * 0.112));

  if (narrow) {
    const spacingX = Math.min(w * 0.29, 160);
    const spacingY = Math.min(h * 0.13, 118);
    pts = [
      { x: -1.12 * spacingX, y: -0.74 * spacingY },
      { x: 1.0 * spacingX, y: -0.88 * spacingY },
      { x: 0, y: 0.96 * spacingY },
      { x: -1.04 * spacingX, y: 0.6 * spacingY },
      { x: 1.16 * spacingX, y: 0.1 * spacingY },
    ];
  } else {
    const spacing = Math.min(w * 0.158, 206);
    const ys = [-0.02, 0.056, -0.045, 0.06, -0.01].map((v) => v * h);
    pts = [-2, -1, 0, 1, 2].map((v, i) => ({ x: v * spacing, y: ys[i] }));
  }

  const midA = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
  const midB = { x: (pts[3].x + pts[4].x) / 2, y: (pts[3].y + pts[4].y) / 2 };
  const micLift = { x: pts[2].x, y: pts[2].y - Math.min(58, h * 0.06) };

  return { w, h, narrow, cx, cy, tile, wordH, tileGap, lockupH, merge, size, pts, midA, midB, micLift };
}

/* ------------------------------------------------------------------ */
/*  Frame computation                                                  */
/* ------------------------------------------------------------------ */
function computeFrame(t, L) {
  const icons = ICONS.map((_, i) => {
    const base = L.pts[i];
    const out = { visible: false, x: base.x, y: base.y, sx: 0, sy: 0, rot: 0, skew: 0, opacity: 1 };
    const tp = T.popStart + i * T.popGap;
    if (t < tp) return out;

    out.visible = true;
    const popP = clamp01((t - tp) / T.popDur);
    const popS = easeOutBack(popP, 2.3);
    const wobble = Math.sin(popP * Math.PI * 2.1) * (1 - popP) * 0.24;
    let sx = popS * (1 + wobble);
    let sy = popS * (1 - wobble);
    let x = base.x;
    let y = base.y + Math.sin((t - tp) / 430 + i * 1.27) * 3.4 * popP;
    let rot = Math.sin((t - tp) / 560 + i * 0.83) * 2.4 * popP;
    let skew = 0;
    let opacity = 1;

    // anticipation – wind up away from the centre right before the pull
    const windStart = T.pullStart - 160;
    if (t > windStart && t < T.pullStart) {
      const a = (t - windStart) / 160;
      const dir = base.x >= 0 ? 1 : -1;
      x += dir * 11 * a;
      y += -3 * a;
      sx *= 1 - 0.07 * a;
      sy *= 1 + 0.07 * a;
    }

    if (i === 2) {
      // centre mic
      if (t > T.pullStart) {
        const liftP = clamp01((t - T.pullStart) / (T.blobHold - T.pullStart));
        let lift = easeInOutCubic(liftP);
        if (t > T.blobHold) lift *= 1 - clamp01((t - T.blobHold) / 220);
        y -= Math.min(58, L.h * 0.06) * lift;
        rot += 9 * Math.sin(liftP * Math.PI);
        sx *= 1 + 0.08 * lift;
        sy *= 1 - 0.04 * lift;
      }
      if (t > T.blobHold) {
        const q = clamp01((t - T.blobHold) / (T.centerMerge - T.blobHold));
        const e = travelEase(q);
        x = lerp(L.micLift.x, L.merge.x, e);
        y = lerp(L.micLift.y, L.merge.y, e);
        const v = Math.sin(q * Math.PI);
        sy *= 1 + 0.5 * v + 0.12 * q;
        sx *= 1 - 0.16 * v;
        rot += -22 * q;
        skew = -10 * v;
        const post = clamp01((t - T.centerMerge) / 120);
        opacity = 1 - post;
      }
    } else {
      const pair = PAIR[i];
      const collide = pair === 'A' ? T.pairA : T.pairB;
      const target = pair === 'A' ? L.midA : L.midB;
      if (t > T.pullStart) {
        const q = clamp01((t - T.pullStart) / (collide - T.pullStart));
        const e = travelEase(q);
        x = lerp(base.x, target.x, e);
        y = lerp(base.y, target.y, e);
        const v = Math.sin(q * Math.PI * 0.92);
        const stretch = v * 0.34 + q * 0.16;
        sx *= 1 + stretch * 0.62;
        sy *= 1 - stretch * 0.2;
        skew = (base.x < 0 ? 1 : -1) * 9 * Math.sin(q * Math.PI);
        rot += (base.x < 0 ? 1 : -1) * 7 * Math.sin(q * Math.PI);

        if (t >= collide) {
          const post = clamp01((t - collide) / 105);
          opacity = 1 - post;
          sx *= 1 + post * 0.55;
          sy *= 1 - post * 0.3;
        }
      }
    }

    out.x = x;
    out.y = y;
    out.sx = sx;
    out.sy = sy;
    out.rot = rot;
    out.skew = skew;
    out.opacity = opacity;
    return out;
  });

  /* ---------------- liquid blobs ---------------- */
  const blobDefs = [
    { key: 'A', born: T.pairA, at: L.midA, dir: -1, k: 1.3 },
    { key: 'B', born: T.pairB, at: L.midB, dir: 1, k: 1.24 },
    { key: 'C', born: T.blobHold, at: L.micLift, dir: 0, k: 0.84 },
  ];

  const blobs = blobDefs.map((b) => {
    const out = { visible: false, x: b.at.x, y: b.at.y, w: 0, h: 0, rot: 0, radius: 50, opacity: 1 };
    if (t < b.born) return out;
    out.visible = true;
    const age = t - b.born;
    const bornP = clamp01(age / 170);
    let s = easeOutBack(bornP, 1.7);
    let x = b.at.x;
    let y = b.at.y;
    let extraX = 0.26 * Math.sin(age / 46 + (b.dir || 1)) * Math.exp(-age / 220);
    let extraY = -0.22 * Math.sin(age / 52 + 1.1 + (b.dir || 1)) * Math.exp(-age / 240);
    let rot = b.dir * 4 * Math.sin(age / 90);
    let skewDeg = 0;
    let opacity = 1;
    let radius = 50;

    // converge on the merge point
    if (t > T.convergeStart) {
      const q = clamp01((t - T.convergeStart) / (T.centerMerge - T.convergeStart));
      const e = travelEase(q);
      x = lerp(b.at.x, L.merge.x, e);
      y = lerp(b.at.y, L.merge.y, e);
      const v = Math.sin(q * Math.PI);
      extraX += 0.46 * v + 0.14 * q;
      extraY -= 0.17 * v;
      rot += b.dir * 16 * q;
      skewDeg = b.dir * 12 * v;
      radius = 50 - 8 * v;
    }

    // impact wobble
    if (t > T.centerMerge) {
      const tau = (t - T.centerMerge) / 1000;
      const decay = Math.exp(-5.2 * Math.max(0, tau));
      const wob = Math.sin(Math.max(0, tau) * 30);
      extraX += 0.34 * wob * decay * (b.dir || (b.key === 'C' ? 0.4 : 1));
      extraY -= 0.3 * Math.sin(Math.max(0, tau) * 26 + 0.5) * decay;
      rot += b.dir * 10 * wob * decay;
    }

    // morph into the rounded-square app tile
    const mq = clamp01((t - T.morphStart) / (T.tileReveal - T.morphStart));
    if (mq > 0) {
      const me = easeInOutCubic(mq);
      const tileSize = L.tile;
      const startSize = L.size * b.k;
      if (b.key === 'A') {
        s = lerp(startSize, tileSize, me) / L.size;
        x = lerp(x, L.merge.x, me);
        y = lerp(y, L.merge.y, me);
        radius = lerp(radius, 27, me);
        extraX *= 1 - me;
        extraY *= 1 - me;
        rot *= 1 - me;
        skewDeg *= 1 - me;
        // cross-fade to the crisp official tile
        opacity = 1 - clamp01((t - (T.tileReveal - 30)) / 90);
      } else {
        const shrink = 1 - easeInCubic(mq);
        s *= shrink;
        x = lerp(x, L.merge.x, me);
        y = lerp(y, L.merge.y, me);
        opacity = 1 - me;
      }
    }

    out.x = x;
    out.y = y;
    out.w = L.size * b.k * s * (1 + extraX);
    out.h = L.size * b.k * s * (1 + extraY);
    out.rot = rot;
    out.skew = skewDeg;
    out.radius = radius;
    out.opacity = opacity;
    return out;
  });

  // impact screen-shake (in px)
  let shakeX = 0;
  let shakeY = 0;
  if (t > T.centerMerge) {
    const age = t - T.centerMerge;
    const decay = Math.exp(-age / 75);
    shakeX = Math.sin(age * 0.115) * 7 * decay;
    shakeY = Math.cos(age * 0.14) * 5 * decay;
  }

  /* ---------------- final lockup ---------------- */
  let tileScale = 0;
  let tileOpacity = 1;
  if (t >= T.tileReveal - 30) {
    const p = clamp01((t - (T.tileReveal - 30)) / 540);
    tileScale = 0.4 + 0.6 * easeOutBack(p, 2.4);
    tileOpacity = clamp01((t - (T.tileReveal - 30)) / 80);
  }
  const wordP = clamp01((t - T.wordStart) / 560);
  const wordReveal = easeOutCubic(wordP);
  const breathe = 1 + 0.012 * Math.sin(Math.max(0, t - T.tileReveal) / 420);

  let overlayOpacity = 1;
  if (t > T.holdEnd) {
    overlayOpacity = 1 - easeInOutQuad(clamp01((t - T.holdEnd) / T.fadeDur));
  }

  return {
    icons,
    blobs,
    shakeX,
    shakeY,
    tileVisible: t >= T.tileReveal - 30,
    tileScale,
    tileOpacity,
    wordP,
    wordReveal,
    breathe,
    overlayOpacity,
  };
}

/* ------------------------------------------------------------------ */
/*  Small UI icons                                                     */
/* ------------------------------------------------------------------ */
function SpeakerIcon({ muted }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
      <path
        d="M4 9.5h3.2L12 5.6v12.8l-4.8-3.9H4z"
        fill="currentColor"
      />
      {muted ? (
        <path d="M16 9l5 6m0-6l-5 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" fill="none" />
      ) : (
        <>
          <path d="M15.2 9.2a4 4 0 0 1 0 5.6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" fill="none" />
          <path d="M17.8 6.8a7.4 7.4 0 0 1 0 10.4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" fill="none" />
        </>
      )}
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  Audio event schedule                                               */
/* ------------------------------------------------------------------ */
function buildAudioSchedule() {
  const events = [];
  ICONS.forEach((_, i) => {
    events.push({ t: T.popStart + i * T.popGap, fn: (a) => a.pop(i) });
  });
  events.push({ t: T.pullStart, fn: (a) => a.whoosh('up', 0.5) });
  events.push({ t: T.pairA, fn: (a) => a.thump(0.78) });
  events.push({ t: T.pairB, fn: (a) => a.thump(0.68) });
  events.push({ t: T.blobHold + 20, fn: (a) => a.whoosh('up', 0.48) });
  events.push({ t: T.centerMerge, fn: (a) => { a.thump(1); a.squish(); } });
  events.push({ t: T.morphStart + 40, fn: (a) => a.whoosh('up', 0.42) });
  events.push({ t: T.tileReveal, fn: (a) => a.ding() });
  events.push({ t: T.wordStart + 120, fn: (a) => a.sparkle() });
  events.push({ t: T.holdEnd, fn: (a) => a.whoosh('down', 0.55) });
  return events.sort((a, b) => a.t - b.t);
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */
export default function Intro({ onFinish, staticMode = false }) {
  const [muted, setMuted] = useState(false);
  const [layout, setLayout] = useState(() => {
    if (typeof window === 'undefined') return computeLayout(1440, 900);
    return computeLayout(window.innerWidth, window.innerHeight);
  });
  const [frame, setFrame] = useState(() => computeFrame(0, layout));

  const audioRef = useRef(null);
  const rafRef = useRef(0);
  const startRef = useRef(0);
  const lastTRef = useRef(-1);
  const eventIdxRef = useRef(0);
  const scheduleRef = useMemo(() => buildAudioSchedule(), []);
  const finishedRef = useRef(false);
  const skipBtnRef = useRef(null);
  const mutedRef = useRef(muted);

  useEffect(() => {
    mutedRef.current = muted;
    audioRef.current?.setMuted(muted);
  }, [muted]);

  const finish = useCallback(
    (reason) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      cancelAnimationFrame(rafRef.current);
      audioRef.current?.dispose();
      audioRef.current = null;
      onFinish?.(reason);
    },
    [onFinish]
  );

  // layout on resize
  useEffect(() => {
    const onResize = () => {
      const next = computeLayout(window.innerWidth, window.innerHeight);
      setLayout(next);
      if (staticMode) setFrame(computeFrame(T.holdEnd - 100, next));
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [staticMode]);

  // static (reduced-motion) end card – jump straight to the finished lockup
  useEffect(() => {
    if (!staticMode) return undefined;
    setFrame(computeFrame(T.holdEnd - 100, layout));
    return undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [staticMode]);

  // main animation loop
  useEffect(() => {
    if (staticMode) return undefined;
    let cancelled = false;
    const audio = createIntroAudio(mutedRef.current);
    audioRef.current = audio;

    const unlock = () => audioRef.current?.unlock();
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock);

    startRef.current = performance.now();
    lastTRef.current = -1;
    eventIdxRef.current = 0;

    const tick = (now) => {
      if (cancelled) return;
      const t = now - startRef.current;
      if (t >= T.popStart && lastTRef.current < T.popStart) audioRef.current?.unlock();

      // fire scheduled sounds exactly once
      while (eventIdxRef.current < scheduleRef.current.length) {
        const ev = scheduleRef.current[eventIdxRef.current];
        if (ev.t > t) break;
        if (ev.t > lastTRef.current) {
          try {
            ev.fn(audioRef.current);
          } catch {
            /* audio failures must never break the animation */
          }
        }
        eventIdxRef.current += 1;
      }
      lastTRef.current = t;

      if (t >= INTRO_DURATION) {
        setFrame(computeFrame(INTRO_DURATION, layout));
        finish('completed');
        return;
      }
      setFrame(computeFrame(t, layout));
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
      audioRef.current?.dispose();
      audioRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [staticMode, layout, finish]);

  // focus management + scroll lock + Escape to skip
  useEffect(() => {
    const prevFocus = document.activeElement;
    const html = document.documentElement;
    const prevOverflow = html.style.overflow;
    html.style.overflow = 'hidden';
    const focusTimer = window.setTimeout(() => {
      skipBtnRef.current?.focus({ preventScroll: true });
    }, 40);

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        finish('skipped');
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKeyDown);
      html.style.overflow = prevOverflow;
      if (prevFocus && typeof prevFocus.focus === 'function' && document.contains(prevFocus)) {
        prevFocus.focus({ preventScroll: true });
      }
    };
  }, [finish]);

  const { cx, cy, tile, wordH, tileGap } = layout;
  const isDoneFrame = frame.tileVisible && frame.wordP >= 0.999;

  return (
    <div
      className={`intro${staticMode ? ' intro--static' : ''}`}
      style={{ opacity: frame.overlayOpacity }}
      role="dialog"
      aria-modal="true"
      aria-label="Discord intro animation"
      data-testid="intro-overlay"
      data-done={isDoneFrame ? 'true' : 'false'}
    >
      {/* SVG goo filter used by the liquid merge layer */}
      <svg className="intro__defs" width="0" height="0" aria-hidden="true" focusable="false">
        <defs>
          <filter id="intro-goo" x="-40%" y="-40%" width="180%" height="180%" colorInterpolationFilters="sRGB">
            <feGaussianBlur in="SourceGraphic" stdDeviation="11" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10"
              result="goo"
            />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>
      </svg>

      <div
        className="intro__stage"
        style={{ transform: `translate(${frame.shakeX.toFixed(2)}px, ${frame.shakeY.toFixed(2)}px)` }}
      >
        {/* gooey white liquid that icons melt into */}
        <div className="intro__goo" aria-hidden="true">
          {frame.blobs.map((b, i) =>
            b.visible ? (
              <span
                key={i}
                className="intro__blob"
                style={{
                  left: cx,
                  top: cy,
                  width: Math.max(0, b.w),
                  height: Math.max(0, b.h),
                  borderRadius: `${b.radius}%`,
                  opacity: b.opacity,
                  transform: `translate(-50%, -50%) translate(${b.x.toFixed(2)}px, ${b.y.toFixed(2)}px) rotate(${b.rot.toFixed(2)}deg) skewX(${b.skew.toFixed(2)}deg)`,
                }}
              />
            ) : null
          )}
        </div>

        {/* crisp line icons */}
        <div className="intro__icons" aria-hidden="true">
          {ICONS.map(({ key, Icon }, i) => {
            const s = frame.icons[i];
            if (!s.visible) return null;
            return (
              <span
                key={key}
                className="intro-icon"
                data-icon={key}
                style={{
                  left: cx,
                  top: cy,
                  width: layout.size,
                  height: layout.size,
                  opacity: s.opacity,
                  transform: `translate(-50%, -50%) translate(${s.x.toFixed(2)}px, ${s.y.toFixed(2)}px) rotate(${s.rot.toFixed(2)}deg) skewX(${s.skew.toFixed(2)}deg) scale(${s.sx.toFixed(4)}, ${s.sy.toFixed(4)})`,
                }}
              >
                <Icon />
              </span>
            );
          })}
        </div>

        {/* final lockup: official mark in a white tile + official wordmark */}
        {frame.tileVisible ? (
          <div
            className="intro__lockup"
            style={{
              left: cx,
              top: cy,
              transform: `translate(-50%, -50%) scale(${frame.breathe.toFixed(4)})`,
              ['--tile-size']: `${tile}px`,
              ['--word-h']: `${wordH}px`,
              ['--tile-gap']: `${tileGap}px`,
            }}
          >
            <div
              className="intro__tile"
              style={{
                opacity: frame.tileOpacity,
                transform: `scale(${frame.tileScale.toFixed(4)})`,
              }}
            >
              <img src="/assets/images/discord-symbol-black.svg" alt="" draggable="false" />
            </div>
            <div
              className="intro__wordmark"
              style={{
                opacity: clamp01(frame.wordP * 4),
                clipPath: `inset(-20% ${((1 - frame.wordReveal) * 100).toFixed(2)}% -20% -2%)`,
                transform: `translateY(${((1 - frame.wordReveal) * 10).toFixed(2)}px)`,
              }}
            >
              {/* Official Discord wordmark, cropped from the full white logo */}
              <img src="/assets/images/logo-white.svg" alt="Discord" draggable="false" />
            </div>
          </div>
        ) : null}
      </div>

      {!staticMode ? (
        <div className="intro__controls">
          <button
            type="button"
            className="intro__control-btn"
            aria-label={muted ? 'Unmute intro sound' : 'Mute intro sound'}
            aria-pressed={muted}
            onClick={() => setMuted((m) => !m)}
          >
            <SpeakerIcon muted={muted} />
          </button>
          <button
            type="button"
            ref={skipBtnRef}
            className="intro__skip"
            onClick={() => finish('skipped')}
            data-testid="intro-skip"
          >
            Skip intro
            <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true" focusable="false">
              <path d="M3 8h9M8.5 3.5 13 8l-4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      ) : (
        <button
          type="button"
          ref={skipBtnRef}
          className="intro__skip intro__static-continue"
          onClick={() => finish('skipped')}
        >
          Continue to Discord
          <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true" focusable="false">
            <path d="M3 8h9M8.5 3.5 13 8l-4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      )}

      <p className="intro__sr-only" aria-live="polite">
        Intro animation: gaming, chat, voice, video and friends icons pop in, collide, stretch and merge into the
        Discord app icon.
      </p>
    </div>
  );
}

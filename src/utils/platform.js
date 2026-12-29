import { DISCORD } from '../data/content.js';

/**
 * Lightweight, dependency-free platform detection used to pick the right
 * download affordance (mirrors the locale/platform-aware CTA on discord.com).
 */
export function detectPlatform(nav = typeof navigator !== 'undefined' ? navigator : undefined) {
  const ua = nav?.userAgent || '';
  const maxTouchPoints = nav?.maxTouchPoints || 0;

  const touchMac = /Macintosh/i.test(ua) && maxTouchPoints > 1;
  const isIOS = /iPhone|iPad|iPod/i.test(ua) || touchMac;
  const isAndroid = /Android/i.test(ua);
  const isWindowsPhone = /Windows Phone|IEMobile|WPDesktop/i.test(ua);
  const isMobileUA =
    isAndroid ||
    isIOS ||
    isWindowsPhone ||
    (/Mobile|Opera Mini|Opera Mobi/i.test(ua) && !/iPad/i.test(ua));
  const isWindows = /Windows/i.test(ua) && !isWindowsPhone;
  const isMac = /Macintosh|Mac OS X/i.test(ua) && !isIOS;
  const isLinux = /Linux|X11|CrOS/i.test(ua) && !isAndroid;

  let os = 'other';
  if (isIOS) os = 'ios';
  else if (isAndroid) os = 'android';
  else if (isWindows) os = 'windows';
  else if (isMac) os = 'mac';
  else if (isLinux) os = 'linux';

  const isAppleMobile = os === 'ios';
  const store = isAppleMobile
    ? { label: 'Download on the App Store', shortLabel: 'Download on the App Store', href: DISCORD.appStore }
    : { label: 'Download from Google Play', shortLabel: 'Download on Google Play', href: DISCORD.googlePlay };

  const desktop = {
    linux: {
      label: 'Download for Linux',
      href: DISCORD.linuxDownload,
      dropdown: true,
    },
    windows: {
      label: 'Download for Windows',
      href: DISCORD.windowsDownload,
      dropdown: false,
    },
    mac: {
      label: 'Download for Mac',
      href: DISCORD.macDownload,
      dropdown: false,
    },
    other: {
      label: 'Download for Linux',
      href: DISCORD.linuxDownload,
      dropdown: true,
    },
  };

  const desktopCta = desktop[os] || desktop.other;

  return {
    os,
    isMobileUA,
    isIOS,
    isAndroid,
    store,
    desktopCta,
    // Mobile-UA visitors get a single store button, desktop-UA visitors get
    // the platform download button plus "Open Discord in your browser".
    hero: isMobileUA
      ? {
          kind: 'store',
          label: store.label,
          href: store.href,
          dropdown: false,
        }
      : {
          kind: 'desktop',
          label: desktopCta.label,
          href: desktopCta.href,
          dropdown: desktopCta.dropdown,
        },
    drawer: isMobileUA
      ? { label: store.shortLabel, href: store.href }
      : { label: desktopCta.label, href: desktopCta.href },
  };
}

export function isReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

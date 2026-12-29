// Central content model for the Discord landing page recreation.
// Every route points at the real, official Discord destination.

export const DISCORD = {
  home: 'https://discord.com/',
  download: 'https://discord.com/download',
  nitro: 'https://discord.com/nitro',
  careers: 'https://discord.com/careers',
  login: 'https://discord.com/login',
  app: 'https://discord.com/app',
  servers: 'https://discord.com/servers',
  safety: 'https://discord.com/safety',
  quests: 'https://discord.com/ads/quests',
  support: 'https://support.discord.com/hc/',
  blog: 'https://discord.com/blog',
  developers: 'https://discord.com/developers',
  googlePlay:
    'https://play.google.com/store/apps/details?id=com.discord&hl=en&gl=US',
  appStore: 'https://apps.apple.com/us/app/discord-chat-play-go/id985746746',
  linuxDownload:
    'https://discord.com/api/downloads/distributions/app/installers/latest?channel=stable&platform=linux&arch=x64',
  linuxFormat: (format) =>
    `https://discord.com/api/downloads/distributions/app/installers/latest?channel=stable&platform=linux&arch=x64&format=${format}`,
  windowsDownload: 'https://discord.com/api/download?platform=win',
  macDownload: 'https://discord.com/api/download?platform=osx',
  androidDownload: 'https://discord.com/api/download?platform=android',
  iosDownload: 'https://discord.com/api/download?platform=ios',
};

export const LINUX_FORMATS = ['deb', 'tar.gz', 'rpm', 'pkg.tar.zst'];

/* ------------------------------------------------------------------ */
/*  Desktop navigation                                                 */
/* ------------------------------------------------------------------ */

// Each dropdown mirrors the reference panels: one or two link groups and one
// decorative official illustration that pokes out of the panel.
export const NAV_DROPDOWNS = {
  discover: {
    layout: 'single',
    panelWidth: 203,
    decor: { src: '/assets/images/nav-discover.webp', width: 140, height: 140, className: 'discover' },
    groups: [
      {
        title: 'Resources',
        links: [
          { label: 'Server Directory', href: DISCORD.servers },
          { label: 'Trending Games', href: 'https://discord.com/trending-games' },
          { label: 'Popular Games', href: 'https://discord.com/popular-games' },
        ],
      },
    ],
  },
  safety: {
    layout: 'split',
    panelWidth: 466,
    decor: { src: '/assets/images/nav-safety.webp', width: 200, height: 200, className: 'safety' },
    groups: [
      {
        title: 'Resources',
        links: [
          { label: 'Family Center', href: 'https://discord.com/safety-family-center' },
          { label: 'Safety Library', href: 'https://discord.com/safety-library' },
          { label: 'Safety News', href: 'https://discord.com/safety-news' },
          { label: 'Teen Charter', href: 'https://discord.com/safety-teen-charter' },
          { label: "Discord Player's Guide", href: 'https://discord.com/safety-players-guide' },
        ],
      },
      {
        title: 'Hubs',
        links: [
          { label: 'Parent Hub', href: 'https://discord.com/safety-parents' },
          { label: 'Policy Hub', href: 'https://discord.com/safety-policies' },
          { label: 'Privacy Hub', href: 'https://discord.com/safety-privacy' },
          { label: 'Transparency Hub', href: 'https://discord.com/safety-transparency' },
          { label: 'Wellbeing Hub', href: 'https://discord.com/safety-wellbeing' },
        ],
      },
    ],
  },
  quests: {
    layout: 'single',
    panelWidth: 196,
    decor: { src: '/assets/images/nav-quests.webp', width: 140, height: 165, className: 'quests' },
    groups: [
      {
        title: 'Resources',
        links: [
          { label: 'Advertising', href: 'https://discord.com/ads/quests' },
          { label: 'Success Stories', href: 'https://discord.com/ads/quests-success-stories' },
          { label: 'Quests FAQ', href: 'https://discord.com/ads/quests-faq' },
        ],
      },
    ],
  },
  support: {
    layout: 'single',
    panelWidth: 212,
    decor: { src: '/assets/images/nav-support.webp', width: 150, height: 164, className: 'support' },
    groups: [
      {
        title: 'Resources',
        links: [
          { label: 'Help Center', href: 'https://support.discord.com/hc' },
          {
            label: 'Feedback',
            href: 'https://support.discord.com/hc/requests/new?brand_id=96508&ticket_form_id=34826052965399',
          },
          { label: 'Submit a Request', href: 'https://support.discord.com/hc/en-us/requests/new' },
        ],
      },
    ],
  },
  blog: {
    layout: 'single',
    panelWidth: 276,
    decor: { src: '/assets/images/nav-blog.webp', width: 190, height: 190, className: 'blog' },
    groups: [
      {
        title: 'Collections',
        links: [
          { label: 'Featured', href: 'https://discord.com/blog' },
          { label: 'Community', href: 'https://discord.com/category/community' },
          { label: 'Discord HQ', href: 'https://discord.com/category/company' },
          { label: 'Engineering & Developers', href: 'https://discord.com/category/engineering' },
          { label: 'How to Discord', href: 'https://discord.com/category/how-to-discord' },
          { label: 'Policy & Safety', href: 'https://discord.com/category/safety' },
          { label: 'Product & Features', href: 'https://discord.com/category/product' },
        ],
      },
    ],
  },
  developers: {
    layout: 'stacked',
    panelWidth: 337,
    decor: { src: '/assets/images/nav-developers.webp', width: 190, height: 190, className: 'developers' },
    groups: [
      {
        title: 'Learn',
        links: [
          { label: 'Discord for Game Developers', href: 'https://discord.com/developers' },
          { label: 'Integration', href: 'https://discord.com/developers/social-sdk' },
          { label: 'Social Commerce', href: 'https://discord.com/developers/social-commerce' },
          { label: 'Apps & Activities', href: 'https://discord.com/developers/build' },
          { label: 'Developer Newsletter', href: 'https://discord.com/developers/developer-newsletter' },
          { label: 'Developer Case Studies', href: 'https://discord.com/developers/success-stories' },
        ],
      },
      {
        title: 'Build',
        links: [
          { label: 'Official Game Communities', href: 'https://discord.com/community', external: true },
          { label: 'Developer Portal', href: 'https://discord.com/developers/home', external: true },
          { label: 'Documentation', href: 'https://discord.com/developers/docs/intro', external: true },
          { label: 'Developer Help Center', href: 'https://support-dev.discord.com/hc/en-us', external: true },
        ],
      },
    ],
  },
};

export const NAV_ITEMS = [
  { label: 'Download', href: DISCORD.download },
  { label: 'Nitro', href: DISCORD.nitro },
  { label: 'Discover', menu: 'discover', href: DISCORD.servers },
  { label: 'Safety', menu: 'safety', href: DISCORD.safety },
  { label: 'Quests', menu: 'quests', href: DISCORD.quests },
  { label: 'Support', menu: 'support', href: DISCORD.support },
  { label: 'Blog', menu: 'blog', href: DISCORD.blog },
  { label: 'Developers', menu: 'developers', href: DISCORD.developers },
  { label: 'Careers', href: DISCORD.careers },
];

/* ------------------------------------------------------------------ */
/*  Mobile / tablet drawer navigation                                  */
/* ------------------------------------------------------------------ */

// `href` on a group item makes the title itself a navigable link (as in the
// reference drawer). Panels are keyed to match NAV_ITEMS so both menus share
// the same copy.
export const DRAWER_PANELS = {
  discover: {
    titleHref: DISCORD.servers,
    sections: [
      {
        title: 'Resources',
        links: [
          { label: 'Server Directory', href: DISCORD.servers },
          { label: 'Trending Games', href: 'https://discord.com/trending-games' },
          { label: 'Popular Games', href: 'https://discord.com/popular-games' },
        ],
      },
    ],
  },
  safety: {
    titleHref: DISCORD.safety,
    sections: [
      {
        title: 'Resources',
        links: [
          { label: 'Family Center', href: 'https://discord.com/safety-family-center' },
          { label: 'Safety Library', href: 'https://discord.com/safety-library' },
          { label: 'Safety News', href: 'https://discord.com/safety-news' },
          { label: 'Teen Charter', href: 'https://discord.com/safety-teen-charter' },
          { label: "Discord Player's Guide", href: 'https://discord.com/safety-players-guide' },
        ],
      },
      {
        title: 'Hubs',
        links: [
          { label: 'Parent Hub', href: 'https://discord.com/safety-parents' },
          { label: 'Policy Hub', href: 'https://discord.com/safety-policies' },
          { label: 'Privacy Hub', href: 'https://discord.com/safety-privacy' },
          { label: 'Transparency Hub', href: 'https://discord.com/safety-transparency' },
          { label: 'Wellbeing Hub', href: 'https://discord.com/safety-wellbeing' },
        ],
      },
    ],
  },
  quests: {
    titleHref: DISCORD.quests,
    sections: [
      {
        title: 'Resources',
        links: [
          { label: 'Advertising', href: 'https://discord.com/ads/quests' },
          { label: 'Success Stories', href: 'https://discord.com/ads/quests-success-stories' },
          { label: 'Quests FAQ', href: 'https://discord.com/ads/quests-faq' },
        ],
      },
    ],
  },
  support: {
    titleHref: DISCORD.support,
    sections: [
      {
        title: 'Resources',
        links: [
          { label: 'Help Center', href: 'https://support.discord.com/hc/' },
          {
            label: 'Feedback',
            href: 'https://support.discord.com/hc/requests/new?brand_id=96508&ticket_form_id=34826052965399',
          },
          { label: 'Submit a Request', href: 'https://support.discord.com/hc/en-us/requests/new' },
        ],
      },
    ],
  },
  blog: {
    titleHref: DISCORD.blog,
    sections: [
      {
        title: 'Collections',
        links: [
          { label: 'Featured', href: 'https://discord.com/blog' },
          { label: 'Community', href: 'https://discord.com/category/community' },
          { label: 'Discord HQ', href: 'https://discord.com/category/company' },
          { label: 'Engineering & Developers', href: 'https://discord.com/category/engineering' },
          { label: 'How to Discord', href: 'https://discord.com/category/how-to-discord' },
          { label: 'Policy & Safety', href: 'https://discord.com/category/safety' },
          { label: 'Product & Features', href: 'https://discord.com/category/product' },
        ],
      },
    ],
  },
  developers: {
    titleHref: DISCORD.developers,
    sections: [
      {
        title: 'Learn',
        links: [
          { label: 'Discord for Game Developers', href: 'https://discord.com/developers' },
          { label: 'Integration', href: 'https://discord.com/developers/social-sdk' },
          { label: 'Social Commerce', href: 'https://discord.com/developers/social-commerce' },
          { label: 'Apps & Activities', href: 'https://discord.com/developers/build' },
          { label: 'Developer Newsletter', href: 'https://discord.com/developers/developer-newsletter' },
          { label: 'Developer Case Studies', href: 'https://discord.com/developers/success-stories' },
        ],
      },
      {
        title: 'Build',
        links: [
          { label: 'Official Game Communities', href: 'https://discord.com/community' },
          { label: 'Developer Portal', href: 'https://discord.com/developers/home' },
          { label: 'Documentation', href: 'https://discord.com/developers/docs/intro' },
          { label: 'Developer Help Center', href: 'https://support-dev.discord.com/hc/en-us' },
        ],
      },
    ],
  },
};

/* ------------------------------------------------------------------ */
/*  Footer                                                             */
/* ------------------------------------------------------------------ */

export const FOOTER_COLUMNS = [
  {
    title: 'Product',
    links: [
      { label: 'Download', href: DISCORD.download },
      { label: 'Nitro', href: DISCORD.nitro },
      { label: 'Status', href: 'https://discordstatus.com/', external: true },
      { label: 'App Directory', href: 'https://discord.com/application-directory' },
      { label: 'Gift Cards', href: 'https://discord.com/gift-cards' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About', href: 'https://discord.com/company' },
      { label: 'Jobs', href: 'https://discord.com/careers' },
      { label: 'Brand', href: 'https://discord.com/branding' },
      { label: 'Newsroom', href: 'https://discord.com/newsroom' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'Support', href: 'https://support.discord.com/hc' },
      { label: 'Safety', href: 'https://discord.com/safety' },
      { label: 'Blog', href: 'https://discord.com/blog' },
      { label: 'Creators', href: 'https://discord.com/creators' },
      { label: 'Community', href: 'https://discord.com/community' },
      { label: 'Developers', href: 'https://discord.com/developers' },
      { label: 'Quests', href: 'https://discord.com/ads/quests' },
      { label: 'Official 3rd Party Merch', href: 'https://discordmerch.com/evergreenfooter', external: true },
      {
        label: 'Feedback',
        href: 'https://support.discord.com/hc/requests/new?brand_id=96508&ticket_form_id=34826052965399',
        external: true,
      },
    ],
  },
  {
    title: 'Policies',
    links: [
      { label: 'Terms', href: 'https://discord.com/terms' },
      { label: 'Privacy', href: 'https://discord.com/privacy' },
      { label: 'Cookie Settings', action: 'cookie-settings' },
      { label: 'Guidelines', href: 'https://discord.com/guidelines' },
      { label: 'Acknowledgements', href: 'https://discord.com/acknowledgements' },
      { label: 'Licenses', href: 'https://discord.com/licenses' },
      { label: 'Company Information', href: 'https://discord.com/company-information' },
    ],
  },
];

export const SOCIAL_LINKS = [
  { label: 'X (Twitter)', icon: '/assets/images/social-x.svg', href: 'https://twitter.com/discord' },
  { label: 'Instagram', icon: '/assets/images/social-instagram.svg', href: 'https://www.instagram.com/discord/' },
  { label: 'Facebook', icon: '/assets/images/social-facebook.svg', href: 'https://www.facebook.com/discord/' },
  { label: 'YouTube', icon: '/assets/images/social-youtube.svg', href: 'https://www.youtube.com/discord' },
  { label: 'TikTok', icon: '/assets/images/social-tiktok.svg', href: 'https://www.tiktok.com/@discord' },
];

export const LANGUAGES = [
  { code: 'cs', label: 'Čeština' },
  { code: 'da', label: 'Dansk' },
  { code: 'de', label: 'Deutsch' },
  { code: 'en', label: 'English' },
  { code: 'en-GB', label: 'English (UK)' },
  { code: 'es', label: 'Español' },
  { code: 'es-LA', label: 'Español (América Latina)' },
  { code: 'fr', label: 'Français' },
  { code: 'hr', label: 'Hrvatski' },
  { code: 'it', label: 'Italiano' },
  { code: 'lt', label: 'lietuvių kalba' },
  { code: 'hu', label: 'Magyar' },
  { code: 'nl', label: 'Nederlands' },
  { code: 'no', label: 'Norsk' },
  { code: 'pl', label: 'Polski' },
  { code: 'pt-BR', label: 'Português (Brasil)' },
  { code: 'ro', label: 'Română' },
  { code: 'fi', label: 'Suomi' },
  { code: 'sv', label: 'Svenska' },
  { code: 'vi', label: 'Tiếng Việt' },
  { code: 'tr', label: 'Türkçe' },
  { code: 'el', label: 'Ελληνικά' },
  { code: 'bg', label: 'български' },
  { code: 'ru', label: 'Русский' },
  { code: 'uk', label: 'Українська' },
  { code: 'hi', label: 'हिंदी' },
  { code: 'th', label: 'ไทย' },
  { code: 'ko', label: '한국어' },
  { code: 'zh-Hans', label: '中文' },
  { code: 'zh-TW', label: '中文(繁體)' },
  { code: 'ja', label: '日本語' },
];

/* ------------------------------------------------------------------ */
/*  Feature sections                                                   */
/* ------------------------------------------------------------------ */

export const FEATURE_SECTIONS = [
  {
    id: 'section-2',
    className: 'sec-2',
    index: 2,
    mediaSide: 'left',
    title: 'MAKE YOUR GROUP CHATS MORE FUN',
    body:
      'Use custom emoji, stickers, soundboard effects and more to add your personality to your voice, video, or text chat. Set your avatar and a custom status, and write your own profile to show up in chat your way.',
    video: '/assets/videos/section-2.mp4',
    poster: '/assets/images/poster-2.jpg',
    mediaBg: '/assets/images/s2-bg.webp',
    decor: ['party-wumpus', 'egg'],
  },
  {
    id: 'section-3',
    className: 'sec-3',
    index: 3,
    mediaSide: 'right',
    title: 'STREAM LIKE YOU’RE IN THE SAME ROOM',
    body:
      'High quality and low latency streaming makes it feel like you’re hanging out on the couch with friends while playing a game, watching shows, looking at photos, or idk doing homework or something.',
    video: '/assets/videos/section-3.mp4',
    poster: '/assets/images/poster-3.jpg',
    mediaBg: '/assets/images/s3-sameroom.webp',
    decor: ['clyde-cube'],
  },
  {
    id: 'section-4',
    className: 'sec-4',
    index: 4,
    mediaSide: 'left',
    title: "HOP IN WHEN YOU'RE FREE, NO NEED TO CALL",
    body:
      'Easily hop in and out of voice or text chats without having to call or invite anyone, so your party chat lasts before, during, and after your game session.',
    video: '/assets/videos/section-4.mp4',
    poster: '/assets/images/poster-4.jpg',
    mediaBg: '/assets/images/s4-hop-in.webp',
    decor: ['box'],
  },
  {
    id: 'section-5',
    className: 'sec-5',
    index: 5,
    mediaSide: 'right',
    title: "SEE WHO'S AROUND TO CHILL",
    body:
      "See who's around, playing games, or just hanging out. For supported games, you can see what modes or characters your friends are playing and directly join up.",
    video: '/assets/videos/section-5.mp4',
    poster: '/assets/images/poster-5.jpg',
    mediaBg: '/assets/images/s5-status.webp',
    decor: [],
  },
  {
    id: 'section-6',
    className: 'sec-6',
    index: 6,
    mediaSide: 'left',
    title: 'ALWAYS HAVE SOMETHING TO DO TOGETHER',
    body:
      'Watch videos, play built-in games, listen to music, or just scroll together and spam memes. Seamlessly text, call, video chat, and play games, all in one group chat.',
    video: '/assets/videos/section-6.mp4',
    poster: '/assets/images/poster-6.jpg',
    mediaBg: '/assets/images/s6-activities.webp',
    decor: ['coin', 'set', 'characters', 'plump'],
  },
  {
    id: 'section-7',
    className: 'sec-7',
    index: 7,
    mediaSide: 'right',
    title: 'WHEREVER YOU GAME, HANG OUT HERE',
    body:
      'On your PC, phone, or console, you can still hang out on Discord. Easily switch between devices and use tools to manage multiple group chats with friends.',
    video: '/assets/videos/section-7.mp4',
    poster: '/assets/images/poster-7.jpg',
    mediaBg: '/assets/images/s7-platforms.webp',
    decor: [],
  },
];

export const MARQUEE_WORDS = ['TALK', 'PLAY', 'CHAT', 'HANG OUT'];

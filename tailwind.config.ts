import type { Config } from 'tailwindcss';

/** Every design token is a CSS variable (src/styles/tokens.css); Tailwind only maps names to them. */
const v = (name: string) => `var(--${name})`;

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    // Breakpoints from the design: tablet artboards are 1024 px with an 88 px rail,
    // desktop artboards are 1440 px with the 240 px sidebar.
    screens: {
      sm: '640px',
      tablet: '768px',
      lg: '1024px',
      desktop: '1280px',
      wide: '1440px',
    },
    colors: {
      transparent: 'transparent',
      current: 'currentColor',
      white: '#ffffff',
      bg: v('bg'),
      surface: { DEFAULT: v('surface'), 2: v('surface-2'), 3: v('surface-3') },
      border: { DEFAULT: v('border'), strong: v('border-strong') },
      text: { DEFAULT: v('text'), 2: v('text-2'), 3: v('text-3') },
      brand: {
        DEFAULT: v('brand'),
        hover: v('brand-hover'),
        press: v('brand-press'),
        weak: v('brand-weak'),
        text: v('brand-text'),
        on: v('on-brand'),
        logo: v('logo-bg'),
      },
      side: {
        bg: v('side-bg'),
        text: v('side-text'),
        strong: v('side-text-strong'),
        hover: v('side-hover'),
        active: v('side-active'),
        border: v('side-border'),
        muted: v('side-muted'),
        ok: v('side-ok'),
      },
      focus: { DEFAULT: v('focus'), weak: v('focus-weak'), dark: v('focus-on-dark') },
      ok: { DEFAULT: v('ok'), bg: v('ok-bg'), border: v('ok-border'), solid: v('ok-solid') },
      warn: { DEFAULT: v('warn'), bg: v('warn-bg'), border: v('warn-border'), solid: v('warn-solid') },
      alarm: {
        DEFAULT: v('alarm'),
        bg: v('alarm-bg'),
        border: v('alarm-border'),
        solid: v('alarm-solid'),
        on: v('on-alarm'),
      },
      info: { DEFAULT: v('info'), bg: v('info-bg'), border: v('info-border') },
      danger: { DEFAULT: v('danger'), hover: v('danger-hover'), press: v('danger-press') },
      disabled: { bg: v('disabled-bg'), text: v('disabled-text') },
      series: { 1: v('series-1'), target: v('series-target'), band: v('band'), night: v('night') },
      overlay: v('overlay'),
    },
    fontFamily: {
      sans: ['"Inter Variable"', 'Inter', 'system-ui', '-apple-system', '"Segoe UI"', 'Roboto', 'sans-serif'],
      mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
    },
    // Type scale from the design system ("Type, spacing & elevation").
    fontSize: {
      caption: ['12px', { lineHeight: '16px' }],
      meta: ['13px', { lineHeight: '18px' }],
      body: ['14px', { lineHeight: '20px' }],
      'body-lg': ['15px', { lineHeight: '20px' }],
      h3: ['16px', { lineHeight: '24px', fontWeight: '600' }],
      lead: ['18px', { lineHeight: '24px' }],
      h2: ['20px', { lineHeight: '28px', letterSpacing: '-0.01em', fontWeight: '600' }],
      stat: ['22px', { lineHeight: '28px', letterSpacing: '-0.01em' }],
      metric: ['24px', { lineHeight: '32px' }],
      h1: ['28px', { lineHeight: '36px', letterSpacing: '-0.015em', fontWeight: '700' }],
      kpi: ['36px', { lineHeight: '40px', letterSpacing: '-0.02em' }],
      display: ['48px', { lineHeight: '56px', letterSpacing: '-0.02em' }],
      // Chart axis labels and the rail's tiny status line.
      tick: ['11px', { lineHeight: '14px' }],
    },
    borderRadius: {
      none: '0',
      xs: '4px',
      sm: '6px',
      seg: '7px',
      md: '8px',
      toast: '10px',
      lg: '12px',
      full: '9999px',
    },
    boxShadow: {
      none: 'none',
      sm: v('shadow-sm'),
      md: v('shadow-md'),
      lg: v('shadow-lg'),
    },
    extend: {
      spacing: {
        sidebar: '240px',
        rail: '88px',
        header: '65px',
        'header-touch': '73px',
      },
      zIndex: { nav: '30', overlay: '40', toast: '50' },
    },
  },
  plugins: [],
} satisfies Config;

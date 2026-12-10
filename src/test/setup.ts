import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';
import { i18n } from '@/i18n';

// Tests read the English text.
void i18n.changeLanguage('en');

afterEach(() => cleanup());

// jsdom has no matchMedia: report the 1440 px desktop artboard, no reduced motion.
if (!window.matchMedia) {
  window.matchMedia = (query: string) => {
    const min = /min-width:\s*(\d+)px/.exec(query);
    const max = /max-width:\s*(\d+)px/.exec(query);
    const width = 1440;
    const matches = (!min || width >= Number(min[1])) && (!max || width <= Number(max[1])) && !query.includes('reduce');
    return {
      matches,
      media: query,
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    } as MediaQueryList;
  };
}

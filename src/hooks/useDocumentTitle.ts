import { useEffect } from 'react';
import { t } from '@/i18n';

/** Sets the browser tab title, so screen-reader users hear where a route change landed. */
export function useDocumentTitle(title: string) {
  useEffect(() => {
    // Pages remount on a language change, so this runs again with the new language.
    document.title = t('shell:documentTitle', { title });
  }, [title]);
}

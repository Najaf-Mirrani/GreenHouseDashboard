import { useEffect } from 'react';

/** Sets the browser tab title, so screen-reader users hear where a route change landed. */
export function useDocumentTitle(title: string) {
  useEffect(() => {
    document.title = `${title} · GreenHouse`;
  }, [title]);
}

import { useTranslation } from 'react-i18next';
import { formatTime } from '@/lib/format';

interface LiveIndicatorProps {
  connected: boolean;
  updatedAt: number;
  /** Text before the time. Defaults to "Live · updated" in the current language. */
  prefix?: string;
}

/** "● Live · updated 14:32:05". Not a live region: it changes every few seconds. */
export function LiveIndicator({ connected, updatedAt, prefix }: LiveIndicatorProps) {
  const { t } = useTranslation('shell');
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap text-meta text-text-3">
      {connected ? <span className="live-dot" aria-hidden="true" /> : <span className="h-2 w-2 rounded-full bg-border-strong" aria-hidden="true" />}
      {connected ? (
        <span>
          {prefix ?? t('live.updated')} <time className="tabular" dateTime={new Date(updatedAt).toISOString()}>{formatTime(updatedAt)}</time>
        </span>
      ) : (
        t('live.connecting')
      )}
    </span>
  );
}

import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { AssistantSuggestion } from '@/data/twin';
import { buttonClasses } from '@/components/ui/button-styles';
import { cn } from '@/lib/cn';
import { AssistantIcon } from './icons';

interface ClimateAssistantCardProps {
  compartmentNumber: number;
  suggestion: AssistantSuggestion;
  /** Full-width layout (tablet): a little more room for the body text. */
  wide?: boolean;
}

/** Smart control: one suggestion for the selected compartment. Nothing changes until the grower approves. */
export function ClimateAssistantCard({ compartmentNumber, suggestion, wide }: ClimateAssistantCardProps) {
  const { t } = useTranslation('twin');
  return (
    <aside
      aria-label={t('assistant.aria', { number: compartmentNumber })}
      aria-live="polite"
      className="flex flex-col gap-2.5 rounded-lg border border-info-border bg-info-bg px-4 py-3.5"
    >
      <p className="flex items-center gap-2 text-caption font-bold uppercase tracking-[0.04em] text-info">
        <AssistantIcon size={16} />
        {t('assistant.heading', { number: compartmentNumber })}
      </p>
      <p className="text-body-lg font-semibold leading-[22px]">{suggestion.title}</p>
      <p className={cn('text-meta text-text-2', wide && 'max-w-[760px]')}>{suggestion.body}</p>
      {suggestion.action && (
        <div className="flex flex-wrap items-center gap-2">
          <Link to={suggestion.action.to} className={buttonClasses({ variant: 'primary', size: 'sm' })}>
            {suggestion.action.label}
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <span className="text-caption text-text-3">{t('assistant.approve')}</span>
        </div>
      )}
    </aside>
  );
}

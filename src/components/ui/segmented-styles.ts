/** Shared look of the segmented control and segmented tabs (design: `.seg`, `.seg-item`). */
export const segTrack = 'scrollbar-none inline-flex w-fit max-w-full flex-none items-center gap-0.5 overflow-x-auto rounded-toast border border-border bg-surface-3 p-[3px]';

export const segItem =
  'inline-flex flex-none items-center justify-center gap-1.5 whitespace-nowrap rounded-seg border-0 bg-transparent font-medium text-text-2 cursor-pointer ' +
  'transition-colors hover:bg-surface-2 hover:text-text focus-ring-tight ' +
  'aria-pressed:bg-surface aria-pressed:font-semibold aria-pressed:text-text aria-pressed:shadow-sm ' +
  'aria-selected:bg-surface aria-selected:font-semibold aria-selected:text-text aria-selected:shadow-sm';

/** 32 px on desktop, 44 px touch target below it. */
export const segSizes = {
  adaptive: 'h-11 px-3.5 text-body desktop:h-8 desktop:px-3 desktop:text-meta',
  md: 'h-8 px-3 text-meta',
  lg: 'h-11 px-3.5 text-body',
} as const;

export type SegSize = keyof typeof segSizes;

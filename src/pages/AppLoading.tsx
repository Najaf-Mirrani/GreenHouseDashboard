import { Logo } from '@/components/dashboard/Logo';

/** Shown on a cold start while the first page's code downloads. */
export function AppLoading() {
  return (
    <div role="status" className="flex min-h-screen flex-col items-center justify-center gap-4 bg-side-bg">
      <Logo />
      <span className="text-meta text-side-muted">Loading dashboard…</span>
    </div>
  );
}

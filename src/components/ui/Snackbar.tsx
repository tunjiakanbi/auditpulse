// M3 snackbar + polite live region. Rendered inside whichever modal is open,
// because content outside a modal <dialog> is inert and its announcements are skipped.
import { CircleAlert, Check } from 'lucide-react';

export interface Toast {
  id: number;
  message: string;
  tone: 'success' | 'error';
}

export function Snackbar({ toast }: { toast: Toast | null }) {
  return (
    <>
      <div role="status" aria-live="polite" className="sr-only">
        {toast?.message}
      </div>
      {toast && (
        <div
          key={toast.id}
          aria-hidden="true"
          className="fixed bottom-28 left-1/2 medium:bottom-6 z-[60] flex max-w-[calc(100vw-32px)] -translate-x-1/2 items-center gap-2 rounded-[4px] bg-m3-inverse-surface px-4 py-3 text-sm text-m3-inverse-on-surface shadow-lg"
        >
          {toast.tone === 'error' ? (
            <CircleAlert className="size-4 shrink-0 text-m3-error-container" aria-hidden />
          ) : (
            <Check className="size-4 shrink-0" aria-hidden />
          )}
          {toast.message}
        </div>
      )}
    </>
  );
}

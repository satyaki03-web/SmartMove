import { useEffect, useRef } from 'react';
import {
  PROTOTYPE_SCOPE_INCLUDED,
  PROTOTYPE_SCOPE_OUT_OF_SCOPE,
} from '../data/constants';
import { CloseIcon } from './Icons';

interface PrototypeScopeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function PrototypeScopeModal({
  isOpen,
  onClose,
}: PrototypeScopeModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    closeBtnRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      previousFocusRef.current?.focus();
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-6 bg-black/40"
      role="presentation"
      onClick={onClose}
    >
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/click-events-have-key-events */}
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="scope-modal-title"
        className="w-full sm:max-w-lg bg-[var(--bg-surface)] border border-[var(--border)] rounded-t-[26px] sm:rounded-[26px] p-6 pb-[max(24px,env(safe-area-inset-bottom))] sm:pb-6 space-y-5 max-h-[85dvh] overflow-y-auto shadow-[var(--shadow-card)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h2
              id="scope-modal-title"
              className="font-display text-[20px] font-bold text-[var(--text)]"
            >
              Prototype Scope
            </h2>
            <p className="text-[13px] text-[var(--text-muted)]">
              SmartMove MVP boundaries · 100% client-side, zero login
            </p>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close prototype scope modal"
            className="min-h-[40px] min-w-[40px] -mr-2 -mt-2 rounded-full flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--bg-page)] transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3.5">
          <div className="rounded-[20px] bg-[var(--pastel-lime)] p-4 space-y-2 text-[var(--pastel-lime-text)]">
            <h3 className="font-display text-[14px] font-bold">Included in MVP</h3>
            <ul className="space-y-1.5 text-[13px]">
              {PROTOTYPE_SCOPE_INCLUDED.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span aria-hidden="true">·</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-[20px] bg-[var(--bg-page)] border border-[var(--border)] p-4 space-y-2">
            <h3 className="font-display text-[14px] font-bold text-[var(--text)]">
              Planned for Later / Out of Scope (V2)
            </h3>
            <ul className="space-y-1.5 text-[13px] text-[var(--text-muted)]">
              {PROTOTYPE_SCOPE_OUT_OF_SCOPE.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span aria-hidden="true">·</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto min-h-[44px] rounded-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--text-on-primary)] font-semibold text-[14px] px-6 py-2 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}

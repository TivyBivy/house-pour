import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

interface ModalDialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  variant?: 'center' | 'drawer';
  headerActions?: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
}

export function ModalDialog({
  open,
  onClose,
  title,
  subtitle,
  variant = 'center',
  headerActions,
  footer,
  children,
}: ModalDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = React.useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Light-dismiss pointer-coordinate fallback for browsers without native closedby="any"
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !open) return;

    let pressedOutside = false;
    const isOutsidePanel = (e: PointerEvent) => {
      const target = panelRef.current;
      if (!target) return false;
      const r = target.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };

    const onDown = (e: PointerEvent) => {
      pressedOutside = isOutsidePanel(e);
    };
    const onUp = (e: PointerEvent) => {
      if (pressedOutside && isOutsidePanel(e)) {
        onClose();
      }
      pressedOutside = false;
    };

    dialog.addEventListener('pointerdown', onDown);
    dialog.addEventListener('pointerup', onUp);
    return () => {
      dialog.removeEventListener('pointerdown', onDown);
      dialog.removeEventListener('pointerup', onUp);
    };
  }, [open, onClose]);

  if (!open) return null;

  const isDrawer = variant === 'drawer';

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      {...({ closedby: 'any' } as Record<string, string>)}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClose={() => {
        if (dialogRef.current) dialogRef.current.returnValue = '';
      }}
      className={
        isDrawer
          ? 'fixed inset-0 h-dvh w-screen overflow-hidden flex items-end justify-end sm:items-stretch'
          : 'fixed inset-0 h-dvh w-screen overflow-hidden flex items-end sm:items-center justify-center sm:p-4'
      }
    >
      <div
        ref={panelRef}
        className={
          isDrawer
            ? 'menu-frame flex max-h-[94dvh] sm:max-h-dvh w-full sm:w-[540px] md:w-[580px] flex-col rounded-t-md sm:rounded-none shadow-2xl overflow-hidden'
            : 'menu-frame flex max-h-[92dvh] w-full sm:max-w-2xl flex-col rounded-t-md sm:rounded-sm shadow-2xl overflow-hidden'
        }
        style={{
          backgroundColor: 'var(--bg-elevated)',
          borderColor: 'var(--border-strong)',
        }}
      >
        <div
          className="flex shrink-0 items-start justify-between gap-3 border-b-2 border-double px-6 py-4"
          style={{ borderColor: 'var(--border-strong)' }}
        >
          <div className="min-w-0">
            <h1
              id={titleId}
              className="font-display text-3xl font-semibold italic leading-tight"
              style={{ color: 'var(--text-primary)' }}
            >
              {title}
            </h1>
            {subtitle && (
              <p className="font-caps mt-1 text-[10px]" style={{ color: 'var(--text-muted)' }}>
                {subtitle}
              </p>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {headerActions}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close dialog"
              className="flex h-9 w-9 items-center justify-center rounded-sm border transition-colors hover:opacity-90"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-secondary)',
              }}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>

        {footer && (
          <div
            className="shrink-0 border-t px-6 py-3.5 pb-safe"
            style={{
              backgroundColor: 'var(--bg-inset)',
              borderColor: 'var(--border-strong)',
            }}
          >
            {footer}
          </div>
        )}
      </div>
    </dialog>
  );
}

import { Drawer } from 'antd';
import type { ReactNode } from 'react';

export interface SheetAction {
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
}

interface Props {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  /** Top-left text button; defaults to nothing (the grabber, mask and swipe-close already dismiss) */
  leading?: SheetAction;
  /** Top-right text button, e.g. "Done" */
  trailing?: SheetAction;
  /** Pinned under the content with the safe-area inset, e.g. the primary button */
  footer?: ReactNode;
  /** Nearly full height (pickers, long forms); otherwise as tall as the content */
  tall?: boolean;
  /** `white` for plain content; `grouped` (default) for ListSections on the grey iOS background */
  surface?: 'grouped' | 'white';
  children: ReactNode;
}

const TextAction = ({ action, bold }: { action: SheetAction; bold?: boolean }) => (
  <button
    type="button"
    onClick={action.onPress}
    disabled={action.disabled || action.loading}
    className={`-mx-2 flex h-11 items-center px-2 text-body text-indigo-600 active:opacity-60 disabled:text-slate-400 ${
      bold ? 'font-semibold' : ''
    }`}
  >
    {action.loading ? '…' : action.label}
  </button>
);

/**
 * iOS bottom sheet: grabber, centred title with optional Cancel / Done, scrolling content and a pinned footer.
 * Use it for every overlay (forms, pickers, details); confirmations use `ActionSheet`.
 */
const Sheet = ({ open, onClose, title, leading, trailing, footer, tall = false, surface = 'grouped', children }: Props) => (
  <Drawer
    open={open}
    onClose={onClose}
    placement="bottom"
    height={tall ? '92dvh' : 'auto'}
    closable={false}
    destroyOnHidden
    styles={{
      wrapper: { maxHeight: '92dvh', maxWidth: 430, marginInline: 'auto', boxShadow: 'none' },
      section: { borderRadius: '16px 16px 0 0', overflow: 'hidden' },
      body: { padding: 0, display: 'flex', flexDirection: 'column', minHeight: 0 },
    }}
  >
    <div className={`flex max-h-[92dvh] min-h-0 flex-1 flex-col ${surface === 'grouped' ? 'bg-slate-100' : 'bg-white'}`}>
      <div className="flex shrink-0 justify-center pt-2">
        <span aria-hidden className="h-1.5 w-9 rounded-full bg-slate-300" />
      </div>
      {(title || leading || trailing) && (
        <div className="grid shrink-0 grid-cols-[1fr_auto_1fr] items-center gap-2 px-4">
          <div className="justify-self-start">{leading && <TextAction action={leading} />}</div>
          <div className="max-w-[60vw] truncate text-center text-headline text-slate-900">{title}</div>
          <div className="justify-self-end">{trailing && <TextAction action={trailing} bold />}</div>
        </div>
      )}
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-2 pb-4">{children}</div>
      {footer && (
        <div className="shrink-0 border-t border-slate-200/70 bg-white/90 px-4 pt-3 pb-safe-3 backdrop-blur-xl">{footer}</div>
      )}
      {!footer && <div className="shrink-0 pb-safe" />}
    </div>
  </Drawer>
);

export default Sheet;

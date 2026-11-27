import { Drawer } from 'antd';

export interface ActionSheetItem {
  label: string;
  onPress: () => void;
  /** Red, for removing or declining */
  destructive?: boolean;
  /** Bold, the expected choice */
  primary?: boolean;
  loading?: boolean;
}

interface Props {
  open: boolean;
  onClose: () => void;
  title?: string;
  message?: string;
  actions: ActionSheetItem[];
  cancelLabel?: string;
}

/**
 * iOS action sheet: a confirmation or a short list of actions floating at the bottom, with Cancel apart.
 * Use instead of Popconfirm and dropdown menus (hire this pro?, remove address?, edit / make default / remove).
 */
const ActionSheet = ({ open, onClose, title, message, actions, cancelLabel = 'Cancel' }: Props) => (
  <Drawer
    open={open}
    onClose={onClose}
    placement="bottom"
    height="auto"
    closable={false}
    destroyOnHidden
    styles={{
      wrapper: { maxWidth: 430, marginInline: 'auto', boxShadow: 'none', background: 'transparent' },
      section: { background: 'transparent', boxShadow: 'none' },
      body: { padding: 0 },
    }}
  >
    <div className="flex flex-col gap-2 px-2 pb-safe-3">
      <div className="overflow-hidden rounded-2xl bg-white/95 text-center backdrop-blur-xl">
        {(title || message) && (
          <div className="border-b border-slate-200/80 px-6 py-3.5">
            {title && <div className="text-footnote font-semibold text-slate-500">{title}</div>}
            {message && <div className="mt-0.5 text-footnote text-slate-500">{message}</div>}
          </div>
        )}
        {actions.map((action, index) => (
          <button
            key={action.label}
            type="button"
            onClick={action.onPress}
            disabled={action.loading}
            className={`flex h-14 w-full items-center justify-center text-title3 font-normal active:bg-slate-100 disabled:opacity-60 ${
              index > 0 ? 'border-t border-slate-200/80' : ''
            } ${action.destructive ? 'text-red-600' : 'text-indigo-600'} ${action.primary ? '!font-semibold' : ''}`}
          >
            {action.loading ? 'Please wait…' : action.label}
          </button>
        ))}
      </div>
      <button
        type="button"
        onClick={onClose}
        className="flex h-14 w-full items-center justify-center rounded-2xl bg-white text-title3 font-semibold text-indigo-600 active:bg-slate-100"
      >
        {cancelLabel}
      </button>
    </div>
  </Drawer>
);

export default ActionSheet;

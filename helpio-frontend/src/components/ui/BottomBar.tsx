import type { ReactNode } from 'react';

interface Props {
  /** Above the buttons, e.g. an error or a total */
  note?: ReactNode;
  children: ReactNode;
}

/**
 * The screen's main action, pinned to the bottom of the scroll area over a frosted bar (with the iPhone's
 * home-indicator inset when the tab bar is hidden). Put it last in a page whose root is `min-h-full flex flex-col`,
 * so it also sits at the bottom when the content is short.
 */
const BottomBar = ({ note, children }: Props) => (
  <div className="sticky -bottom-5 z-20 -mx-5 mt-auto -mb-5 flex flex-col gap-2 border-t border-slate-200/70 bg-white/85 px-5 pt-3 pb-safe-3 backdrop-blur-xl">
    {note}
    {children}
  </div>
);

export default BottomBar;

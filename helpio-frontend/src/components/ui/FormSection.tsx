import type { ReactNode } from 'react';

interface Props {
  title?: ReactNode;
  /** Explanation under the group (privacy notes, hints) */
  footer?: ReactNode;
  children: ReactNode;
}

/**
 * iOS grouped form section. Put antd `Form.Item`s (with `variant="borderless"` inputs) or ListRows inside: each child
 * becomes a row with a hairline separator. The row styling lives in style.scss (`.ios-group`).
 */
const FormSection = ({ title, footer, children }: Props) => (
  <section className="flex flex-col gap-1.5">
    {title && <h2 className="px-4 text-footnote font-medium tracking-wide text-slate-500 uppercase">{title}</h2>}
    <div className="ios-group">{children}</div>
    {footer && <p className="px-4 text-footnote text-slate-500">{footer}</p>}
  </section>
);

export default FormSection;

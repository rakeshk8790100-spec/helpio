import { Button } from 'antd';
import { Sparkles } from 'lucide-react';

interface Props {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  title?: string;
  hint?: string;
}

/** Describe a job in your own words (white card); the post form fills itself in from it. */
const PostJobComposer = ({
  value,
  onChange,
  onSubmit,
  title = 'Describe your job',
  hint = 'In your own words. We fill in the details, and verified pros nearby send quotes.',
}: Props) => (
  <section className="rounded-3xl bg-white p-4">
    <div className="flex items-center gap-2">
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-500 text-white">
        <Sparkles size={17} />
      </span>
      <div className="text-headline text-slate-900">{title}</div>
    </div>
    <div className="mt-1.5 text-subhead text-slate-500">{hint}</div>
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          onSubmit();
        }
      }}
      rows={2}
      placeholder="e.g. Kitchen tap leaking since yesterday"
      aria-label="Describe your job"
      className="mt-3 w-full resize-none rounded-xl bg-slate-100 px-3.5 py-3 text-body text-slate-900 outline-none placeholder:text-slate-400"
    />
    <Button type="primary" block size="large" className="!mt-3" onClick={onSubmit}>
      {value.trim() ? 'Continue' : 'Post a job'}
    </Button>
  </section>
);

export default PostJobComposer;

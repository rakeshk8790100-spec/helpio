/** Page-level loading placeholder: a title and grouped blocks, shaped like an iOS screen. */
const Block = ({ className }: { className: string }) => <div className={`animate-pulse rounded-2xl bg-white ${className}`} />;

const PageSkeleton = () => (
  <div aria-busy="true" aria-label="Loading" className="flex flex-col gap-5">
    <div className="h-9 w-1/2 animate-pulse rounded-xl bg-slate-200/80" />
    <div className="h-11 animate-pulse rounded-xl bg-slate-200/60" />
    <Block className="h-32" />
    <div className="flex gap-3">
      <Block className="h-28 flex-1" />
      <Block className="h-28 flex-1" />
    </div>
    <Block className="h-44" />
  </div>
);

export default PageSkeleton;

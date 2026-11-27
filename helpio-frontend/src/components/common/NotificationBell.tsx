import { Badge, Spin } from 'antd';
import { Bell, BellOff } from 'lucide-react';
import ListSection from '@/components/ui/ListSection';
import Sheet from '@/components/ui/Sheet';

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  /** e.g. "4:05 PM" */
  timeLabel: string;
  read: boolean;
  onOpen: () => void;
}

interface Props {
  unread: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  loading: boolean;
  items: NotificationItem[];
  onMarkAllRead: () => void;
}

const Row = ({ item }: { item: NotificationItem }) => (
  <button type="button" onClick={item.onOpen} className="relative flex w-full gap-3 px-4 py-3 text-left active:bg-slate-100">
    <span aria-hidden className="absolute top-0 right-0 left-9 h-px bg-slate-200/80 [:first-child>&]:hidden" />
    <span aria-hidden className={`mt-2 h-2 w-2 shrink-0 rounded-full ${item.read ? 'bg-transparent' : 'bg-indigo-500'}`} />
    <span className="min-w-0 flex-1">
      <span className="flex items-baseline justify-between gap-2">
        <span className={`truncate text-body ${item.read ? 'text-slate-900' : 'font-semibold text-slate-900'}`}>{item.title}</span>
        <span className="shrink-0 text-footnote text-slate-400">{item.timeLabel}</span>
      </span>
      <span className="mt-0.5 line-clamp-2 block text-subhead text-slate-500">{item.body}</span>
    </span>
  </button>
);

/** Header bell with an unread count; opens a sheet with the latest notifications (new ones first). */
const NotificationBell = ({ unread, open, onOpenChange, loading, items, onMarkAllRead }: Props) => {
  const fresh = items.filter((item) => !item.read);
  const earlier = items.filter((item) => item.read);
  return (
    <>
      <button
        type="button"
        onClick={() => onOpenChange(true)}
        aria-label={unread ? `Notifications, ${unread} unread` : 'Notifications'}
        className="flex h-11 w-11 items-center justify-center rounded-full active:opacity-60"
      >
        <Badge count={unread} size="small" overflowCount={9}>
          <Bell size={22} className="text-slate-700" />
        </Badge>
      </button>
      <Sheet
        open={open}
        onClose={() => onOpenChange(false)}
        title="Notifications"
        leading={unread > 0 ? { label: 'Read all', onPress: onMarkAllRead } : undefined}
        trailing={{ label: 'Done', onPress: () => onOpenChange(false) }}
        tall
      >
        {loading ? (
          <div className="flex justify-center py-10">
            <Spin />
          </div>
        ) : items.length ? (
          <div className="flex flex-col gap-6">
            {fresh.length > 0 && (
              <ListSection title="New">
                {fresh.map((item) => (
                  <Row key={item.id} item={item} />
                ))}
              </ListSection>
            )}
            {earlier.length > 0 && (
              <ListSection title="Earlier">
                {earlier.map((item) => (
                  <Row key={item.id} item={item} />
                ))}
              </ListSection>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2 py-16 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-slate-400">
              <BellOff size={26} />
            </span>
            <span className="text-headline text-slate-900">You're all caught up</span>
            <span className="text-subhead text-slate-500">Quotes, messages and job updates show up here.</span>
          </div>
        )}
      </Sheet>
    </>
  );
};

export default NotificationBell;

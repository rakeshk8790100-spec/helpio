import { Button, Input } from 'antd';
import { ArrowUp } from 'lucide-react';
import { ChatThread } from '@/components/common';
import { AlertBanner, Avatar, PageSkeleton } from '@/components/ui';
import type { JobChatLayoutProps } from '@/pages/jobs/screens/jobChat/types/jobChat.dto';

/** /jobs/:id/chat and /pro/jobs/:id/chat: an iMessage-style conversation about one job (the top bar has the name). */
const JobChatLayout = (p: JobChatLayoutProps) => {
  if (p.status === 'loading') return <PageSkeleton />;
  if (p.status === 'error') return <AlertBanner message={p.message} onRetry={p.onRetry} />;

  return (
    <div className="flex min-h-full flex-col">
      {/* Who and which job */}
      <button type="button" onClick={p.onBack} className="flex flex-col items-center gap-1.5 pb-2 active:opacity-70">
        <Avatar name={p.otherName} src={p.otherAvatarUrl} size="md" />
        <span className="max-w-full truncate px-6 text-footnote text-slate-500">About: {p.title}</span>
      </button>

      <div className="flex-1 py-3">
        <ChatThread messages={p.messages} intro="Phone numbers and emails are hidden for your safety. Keep chats on Helpio." />
      </div>

      {/* Composer */}
      <div className="sticky -bottom-5 z-10 -mx-5 -mb-5 border-t border-slate-200/70 bg-slate-100/90 px-3 pt-2 pb-safe-3 backdrop-blur-xl">
        {p.error && (
          <div className="mb-2">
            <AlertBanner message={p.error} />
          </div>
        )}
        <div className="flex items-end gap-2">
          <Input.TextArea
            value={p.draft}
            onChange={(e) => p.onDraftChange(e.target.value)}
            onPressEnter={(e) => {
              if (!e.shiftKey) {
                e.preventDefault();
                p.onSend();
              }
            }}
            autoSize={{ minRows: 1, maxRows: 5 }}
            maxLength={1000}
            placeholder="Message"
            aria-label={`Message ${p.otherName}`}
            className="!rounded-[20px] !border-slate-200 !bg-white !px-4 !py-2"
          />
          <Button
            type="primary"
            shape="circle"
            icon={<ArrowUp size={20} strokeWidth={2.5} />}
            loading={p.sending}
            disabled={!p.draft.trim()}
            onClick={p.onSend}
            aria-label="Send"
            className="!mb-0.5 !h-9 !w-9 !min-w-9 shrink-0"
          />
        </div>
      </div>
    </div>
  );
};

export default JobChatLayout;

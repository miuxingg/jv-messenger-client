import { useInfiniteQuery, useQuery } from '@tanstack/react-query'
import { InfoIcon, SearchIcon, type LucideIcon } from 'lucide-react'
import { useEffect, useRef, useState, type RefObject } from 'react'
import { Link, useLocation } from 'react-router'

import { ConfirmDialog } from '@/components/confirm-dialog'
import { ErrorState } from '@/components/error-state'
import { LoadMore } from '@/components/load-more'
import { PaneHeader } from '@/components/pane'
import { Spinner } from '@/components/ui/spinner'
import { UserAvatar } from '@/components/user-avatar'
import { paths } from '@/config/paths'
import { useCurrentUser } from '@/features/users/queries'
import { usePageVisible } from '@/lib/use-page-visible'

import { getAvatarProps, getTitle } from '../display'
import { useDeleteMessage, useMarkRead } from '../mutations'
import { conversationQueries } from '../queries'
import type { Message } from '../types'
import { MessageComposer } from './message-composer'
import { MessageEditor } from './message-editor'
import { MessageLog } from './message-log'
import { TypingIndicator } from './typing-indicator'

/** Truyền qua state của router: mở ngay tại một tin, hoặc đặt sẵn con trỏ vào ô soạn tin. */
export type ThreadLocationState = { messageId?: string; focusComposer?: boolean } | null

export function ConversationThread({ conversationId }: { conversationId: string }) {
  const { data: me } = useCurrentUser()
  const detail = useQuery(conversationQueries.detail(conversationId))
  const messages = useInfiniteQuery(conversationQueries.messages(conversationId))
  const { mutate: markRead } = useMarkRead(conversationId)
  const deleteMessage = useDeleteMessage()
  const isVisible = usePageVisible()
  const logRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLDivElement>(null)
  const locationState = useLocation().state as ThreadLocationState

  const [replyTo, setReplyTo] = useState<Message | null>(null)
  const [editing, setEditing] = useState<Message | null>(null)
  const [deleting, setDeleting] = useState<Message | null>(null)

  const conversation = detail.data?.conversation
  const lastSeq = messages.data?.pages[0].items.at(-1)?.seq
  const lastReadSeq = conversation?.lastReadSeq
  useEffect(() => {
    if (isVisible && lastSeq !== undefined && lastReadSeq !== undefined && lastSeq > lastReadSeq) markRead(lastSeq)
  }, [isVisible, lastSeq, lastReadSeq, markRead])

  const jumpTo = useJumpToMessage(logRef, messages)

  const failed = [detail, messages].find((query) => query.error && !query.data)
  if (failed?.error) {
    return (
      <>
        <PaneHeader title="Trò chuyện" />
        <ErrorState message={failed.error.message} onRetry={() => void failed.refetch()} />
      </>
    )
  }

  if (!conversation || !messages.data) return <ThreadSpinner />

  return (
    <>
      <PaneHeader
        title={getTitle(conversation)}
        avatar={<UserAvatar {...getAvatarProps(conversation)} className="size-11 text-lg" />}
        actions={
          <>
            <HeaderLink icon={SearchIcon} label="Tìm tin nhắn" to={paths.searchMessages(conversationId)} />
            {conversation.type === 'GROUP' && (
              <HeaderLink icon={InfoIcon} label="Thông tin nhóm" to={paths.groupInfo(conversationId)} />
            )}
          </>
        }
      />
      <MessageLog
        ref={logRef}
        messages={messages.data.pages.toReversed().flatMap((page) => page.items)}
        myId={me?.id}
        showSenderName={conversation.type === 'GROUP'}
        onJump={jumpTo}
        handlers={{
          onReply: (message) => {
            setEditing(null)
            setReplyTo(message)
          },
          onEdit: setEditing,
          onDelete: setDeleting,
          // Đang sửa thì ô sửa đứng trước ô soạn tin.
          onFocusInput: () => inputRef.current?.querySelector('textarea')?.focus(),
        }}
      >
        {messages.hasNextPage && (
          <LoadMore
            isLoading={messages.isFetchingNextPage}
            isError={messages.isFetchNextPageError}
            onLoad={() => void messages.fetchNextPage()}
          />
        )}
      </MessageLog>
      <TypingIndicator conversationId={conversationId} members={detail.data?.members ?? []} />
      <div ref={inputRef} className="shrink-0">
        {editing && <MessageEditor key={editing.id} message={editing} onClose={() => setEditing(null)} />}
        {/* Chỉ ẩn đi khi đang sửa, để không mất tin và tệp đang soạn. */}
        <MessageComposer
          target={{ conversationId }}
          hidden={!!editing}
          autoFocus={locationState?.focusComposer}
          replyTo={replyTo}
          onCancelReply={() => setReplyTo(null)}
          onSent={() => {
            setReplyTo(null)
            logRef.current?.scrollTo({ top: 0 })
          }}
        />
      </div>
      <ConfirmDialog
        open={!!deleting}
        title="Xoá tin nhắn?"
        description="Mọi người trong cuộc trò chuyện sẽ không xem được tin này nữa."
        confirmLabel="Xoá"
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          if (!deleting) return
          deleteMessage.mutate(deleting)
          if (editing?.id === deleting.id) setEditing(null)
          if (replyTo?.id === deleting.id) setReplyTo(null)
        }}
      />
    </>
  )
}

type MessagesQuery = {
  data?: { pages: { items: Message[] }[] }
  hasNextPage: boolean
  isFetching: boolean
  isFetchNextPageError: boolean
  fetchNextPage: () => unknown
}

/** Cuộn tới một tin; nếu tin chưa có trong khung thì tải dần các tin cũ hơn cho tới khi gặp. */
function useJumpToMessage(
  logRef: RefObject<HTMLDivElement | null>,
  { data, hasNextPage, isFetching, isFetchNextPageError, fetchNextPage }: MessagesQuery,
) {
  const state = useLocation().state as ThreadLocationState
  const [targetId, setTargetId] = useState(state?.messageId)

  useEffect(() => {
    if (!targetId || !data) return
    const row = logRef.current?.querySelector(`[data-message-id="${CSS.escape(targetId)}"]`)
    if (row) {
      row.scrollIntoView({ block: 'center' })
      const flash = row.animate({ backgroundColor: ['var(--primary-soft)', 'transparent'] }, 1500)
      flash.onfinish = () => setTargetId(undefined)
    } else if (hasNextPage && !isFetching && !isFetchNextPageError) {
      fetchNextPage()
    }
  }, [targetId, data, hasNextPage, isFetching, isFetchNextPageError, fetchNextPage, logRef])

  return setTargetId
}

function HeaderLink({ icon: Icon, label, to }: { icon: LucideIcon; label: string; to: string }) {
  return (
    <Link
      to={to}
      aria-label={label}
      title={label}
      className="flex size-11 items-center justify-center rounded-lg text-link outline-ring hover:bg-muted focus-visible:outline-3"
    >
      <Icon className="size-5.5" />
    </Link>
  )
}

export function ThreadSpinner() {
  return (
    <div className="flex flex-1 items-center justify-center">
      <Spinner className="size-6 text-muted-foreground" />
    </div>
  )
}

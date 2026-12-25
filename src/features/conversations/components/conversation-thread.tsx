import { useInfiniteQuery, useQuery } from '@tanstack/react-query'
import { ArrowDownIcon, InfoIcon, SearchIcon, type LucideIcon } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'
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
import { updateDraft, useDraft } from '../drafts'
import { useDeleteMessage, useMarkRead } from '../mutations'
import { conversationQueries } from '../queries'
import type { Message } from '../types'
import { MessageComposer } from './message-composer'
import { MessageEditor } from './message-editor'
import { MessageLog } from './message-log'
import { TypingIndicator } from './typing-indicator'

/** Truyền qua state của router: mở ngay tại một tin, hoặc đặt sẵn con trỏ vào ô soạn tin. */
export type ThreadLocationState = { messageId?: string; focusComposer?: boolean } | null

/** Còn cách cuối khung chừng này (px) thì vẫn coi là đang ở cuối. */
const BOTTOM_MARGIN = 40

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

  const { replyTo: draftReplyTo } = useDraft(conversationId)
  const setReplyTo = (message: Message | null) => updateDraft(conversationId, () => ({ replyTo: message }))
  const [editing, setEditing] = useState<Message | null>(null)
  const [deleting, setDeleting] = useState<Message | null>(null)

  const conversation = detail.data?.conversation
  const lastSeq = messages.data?.pages[0].items.at(-1)?.seq
  const lastReadSeq = conversation?.lastReadSeq
  // Đang cuộn lên xem tin cũ thì chưa thấy tin mới, nên chưa tính là đã xem.
  const [isAtBottom, setIsAtBottom] = useState(!locationState?.messageId)
  const checkAtBottom = useCallback(() => {
    // Khung tin xếp ngược (flex-col-reverse): ở cuối là 0, cuộn lên là số âm.
    if (logRef.current) setIsAtBottom(Math.abs(logRef.current.scrollTop) < BOTTOM_MARGIN)
  }, [])
  useEffect(() => {
    if (isVisible && isAtBottom && lastSeq !== undefined && lastReadSeq !== undefined && lastSeq > lastReadSeq) markRead(lastSeq)
  }, [isVisible, isAtBottom, lastSeq, lastReadSeq, markRead])

  const jumpTo = useJumpToMessage(logRef, messages, checkAtBottom)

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

  const loadedMessages = messages.data.pages.toReversed().flatMap((page) => page.items)
  // Lấy bản mới nhất của tin đang trả lời: tin có thể vừa được sửa, hoặc bị xoá thì không trả lời được nữa.
  const latestReplyTo = loadedMessages.find((message) => message.id === draftReplyTo?.id) ?? draftReplyTo
  const replyTo = latestReplyTo?.deletedAt ? null : latestReplyTo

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
        messages={loadedMessages}
        myId={me?.id}
        readers={detail.data?.members.filter((member) => member.userId !== me?.id) ?? []}
        showSenderName={conversation.type === 'GROUP'}
        onJump={jumpTo}
        onScroll={checkAtBottom}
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
      {!isAtBottom && conversation.unreadCount > 0 && (
        <NewMessagesButton
          count={conversation.unreadCount}
          onClick={() => logRef.current?.scrollTo({ top: 0, behavior: 'smooth' })}
        />
      )}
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
          onSent={() => logRef.current?.scrollTo({ top: 0 })}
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
  onJumped: () => void,
) {
  const state = useLocation().state as ThreadLocationState
  const [targetId, setTargetId] = useState(state?.messageId)

  useEffect(() => {
    if (!targetId || !data) return
    const row = logRef.current?.querySelector(`[data-message-id="${CSS.escape(targetId)}"]`)
    if (row) {
      row.scrollIntoView({ block: 'center' })
      onJumped() // tin đã nằm sẵn trong khung thì không có sự kiện cuộn
      const flash = row.animate({ backgroundColor: ['var(--primary-soft)', 'transparent'] }, 1500)
      flash.onfinish = () => setTargetId(undefined)
    } else if (hasNextPage && !isFetching && !isFetchNextPageError) {
      fetchNextPage()
    }
  }, [targetId, data, hasNextPage, isFetching, isFetchNextPageError, fetchNextPage, logRef, onJumped])

  return setTargetId
}

/** Nổi trên cuối khung tin, nên lúc hiện hay ẩn không làm xê dịch các tin. */
function NewMessagesButton({ count, onClick }: { count: number; onClick: () => void }) {
  return (
    <div className="relative shrink-0">
      <button
        type="button"
        onClick={onClick}
        className="absolute bottom-7 left-1/2 flex h-10 -translate-x-1/2 cursor-pointer items-center gap-1.5 rounded-full bg-foreground px-4 text-sm font-semibold whitespace-nowrap text-white shadow-md outline-offset-2 outline-ring focus-visible:outline-3"
      >
        {count > 99 ? '99+' : count} tin nhắn mới
        <ArrowDownIcon className="size-4" />
      </button>
    </div>
  )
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

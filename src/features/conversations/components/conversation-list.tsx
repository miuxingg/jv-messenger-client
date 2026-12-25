import { useInfiniteQuery } from '@tanstack/react-query'
import { NavLink } from 'react-router'

import { ErrorState } from '@/components/error-state'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { UserAvatar } from '@/components/user-avatar'
import { paths } from '@/config/paths'
import { useCurrentUser } from '@/features/users/queries'
import { formatWhen } from '@/lib/format'
import { cn } from '@/lib/utils'

import { getAvatarProps, getPreview, getTitle } from '../display'
import { conversationQueries } from '../queries'
import type { Conversation } from '../types'

export function ConversationList() {
  const { data: me } = useCurrentUser()
  const { data, error, refetch, hasNextPage, isFetchingNextPage, fetchNextPage } = useInfiniteQuery(
    conversationQueries.list(),
  )

  if (!data) {
    if (error) return <ErrorState message={error.message} onRetry={() => void refetch()} />
    return (
      <div className="space-y-6 px-5 py-3">
        {Array.from({ length: 5 }, (_, index) => (
          <Skeleton key={index} className="h-13 bg-sidebar-accent" />
        ))}
      </div>
    )
  }

  // Một cuộc trò chuyện có thể nằm ở hai trang nếu vừa có tin mới giữa hai lần tải.
  const conversations = [
    ...new Map(data.pages.flatMap((page) => page.items).map((item) => [item.id, item])).values(),
  ].sort((a, b) => Date.parse(b.lastActivityAt) - Date.parse(a.lastActivityAt))

  if (conversations.length === 0) {
    return <p className="px-5 py-3 text-[15px] text-muted-foreground">Chưa có cuộc trò chuyện nào.</p>
  }

  return (
    <>
      <ul>
        {conversations.map((conversation) => (
          <li key={conversation.id}>
            <ConversationRow conversation={conversation} myId={me?.id} />
          </li>
        ))}
      </ul>
      {hasNextPage && (
        <Button
          variant="link"
          className="h-11 w-full shrink-0"
          disabled={isFetchingNextPage}
          onClick={() => void fetchNextPage()}
        >
          Xem thêm
        </Button>
      )}
    </>
  )
}

function ConversationRow({ conversation, myId }: { conversation: Conversation; myId?: string }) {
  const title = getTitle(conversation)
  const { unreadCount } = conversation

  return (
    <NavLink
      to={paths.conversation(conversation.id)}
      className={({ isActive }) =>
        cn(
          'flex items-center gap-3.5 px-5 py-3 -outline-offset-3 outline-ring focus-visible:outline-3',
          isActive ? 'bg-background' : 'hover:bg-sidebar-accent',
        )
      }
    >
      <UserAvatar {...getAvatarProps(conversation)} />
      <span className="flex min-w-0 flex-1 flex-col gap-0.75">
        <span className="flex items-baseline gap-2.5">
          <span className="min-w-0 flex-1 truncate font-semibold">{title}</span>
          <span className="text-[13px] text-muted-foreground">{formatWhen(conversation.lastActivityAt)}</span>
        </span>
        <span className="flex items-center gap-2.5">
          <span
            className={cn('min-w-0 flex-1 truncate text-[15px] text-muted-foreground', unreadCount > 0 && 'font-semibold')}
          >
            {getPreview(conversation.lastMessage, myId)}
          </span>
          {unreadCount > 0 && (
            <span className="h-5.5 min-w-5.5 shrink-0 rounded-full bg-badge px-1.5 text-center text-[13px] leading-5.5 font-semibold">
              {unreadCount > 99 ? '99+' : unreadCount}
              <span className="sr-only"> tin chưa đọc</span>
            </span>
          )}
        </span>
      </span>
    </NavLink>
  )
}

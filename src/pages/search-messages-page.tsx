import { useInfiniteQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, useParams } from 'react-router'

import { ErrorState } from '@/components/error-state'
import { LoadMore } from '@/components/load-more'
import { Pane } from '@/components/pane'
import { SearchInput } from '@/components/search-input'
import { UserAvatar } from '@/components/user-avatar'
import { paths } from '@/config/paths'
import {
  ThreadSpinner,
  type ThreadLocationState,
} from '@/features/conversations/components/conversation-thread'
import { getBody } from '@/features/conversations/display'
import { conversationQueries } from '@/features/conversations/queries'
import { formatWhen } from '@/lib/format'
import { useDebouncedValue } from '@/lib/use-debounced-value'

export default function SearchMessagesPage() {
  const { conversationId = '' } = useParams()
  const [keyword, setKeyword] = useState('')
  const query = useInfiniteQuery(conversationQueries.search(conversationId, useDebouncedValue(keyword.trim())))
  const messages = query.data?.pages.flatMap((page) => page.items)
  const backTo = paths.conversation(conversationId)

  return (
    <Pane title="Tìm tin nhắn" backTo={backTo}>
      <div role="search" className="mb-4">
        <SearchInput autoFocus label="Tìm trong cuộc trò chuyện" maxLength={100} value={keyword} onValueChange={setKeyword} />
      </div>

      {messages ? (
        <>
          {messages.length === 0 && (
            <p className="py-8 text-center text-sm text-muted-foreground">Không tìm thấy tin nhắn nào.</p>
          )}
          <ul>
            {messages.map((message) => (
              <li key={message.id}>
                <Link
                  to={backTo}
                  state={{ messageId: message.id } satisfies ThreadLocationState}
                  className="flex items-center gap-3.5 rounded-2xl px-3 py-2 outline-ring hover:bg-accent focus-visible:outline-3"
                >
                  <UserAvatar {...message.sender} />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline gap-2.5">
                      <span className="min-w-0 flex-1 truncate font-semibold">{message.sender.name}</span>
                      <span className="text-[13px] text-muted-foreground">{formatWhen(message.createdAt)}</span>
                    </span>
                    <span className="line-clamp-2 text-[15px] text-muted-foreground">{getBody(message)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          {query.hasNextPage && (
            <LoadMore
              isLoading={query.isFetchingNextPage}
              isError={query.isFetchNextPageError}
              onLoad={() => void query.fetchNextPage()}
            />
          )}
        </>
      ) : query.error ? (
        <ErrorState message={query.error.message} onRetry={() => void query.refetch()} />
      ) : (
        query.isFetching && <ThreadSpinner />
      )}
    </Pane>
  )
}

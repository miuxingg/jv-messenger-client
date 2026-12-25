import { useEffect, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router'

import { ErrorState } from '@/components/error-state'
import { LoadMore } from '@/components/load-more'
import { Pane } from '@/components/pane'
import { SearchInput } from '@/components/search-input'
import { Skeleton } from '@/components/ui/skeleton'
import { UserAvatar } from '@/components/user-avatar'
import { paths } from '@/config/paths'
import { useCurrentUser, useUsers } from '@/features/users/queries'
import { cn } from '@/lib/utils'

const SEARCH_DELAY = 400

export default function UsersPage() {
  // Từ khoá nằm trên URL để tải lại hoặc chia sẻ link vẫn giữ nguyên.
  const [searchParams, setSearchParams] = useSearchParams()
  const { state } = useLocation()
  const name = searchParams.get('name') ?? ''

  const [keyword, setKeyword] = useState(name)
  const [syncedName, setSyncedName] = useState(name)
  if (name !== syncedName) {
    setSyncedName(name)
    // URL đổi do bấm link hay nút Back thì cập nhật ô nhập; đổi do đang gõ thì để yên.
    if (!(state as { typed?: boolean } | null)?.typed) setKeyword(name)
  }

  // Tự tìm khi ngừng gõ. replace để mỗi lần tìm không thêm một bước vào nút Back.
  useEffect(() => {
    const next = keyword.trim()
    if (next === name) return
    const timer = setTimeout(
      () => setSearchParams(next ? { name: next } : {}, { replace: true, state: { typed: true } }),
      SEARCH_DELAY,
    )
    return () => clearTimeout(timer)
  }, [keyword, name, setSearchParams])

  const { data: me } = useCurrentUser()
  const {
    data,
    error,
    refetch,
    isPlaceholderData,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
  } = useUsers(name)
  // Có người mới đăng ký giữa hai lần tải thì một người có thể nằm ở hai trang.
  const users = [...new Map(data?.pages.flatMap((p) => p.items).map((user) => [user.id, user])).values()]

  return (
    <Pane title="Mọi người">
      <div role="search" className="mb-4">
        <SearchInput label="Tìm theo tên" value={keyword} onValueChange={setKeyword} />
      </div>

      {data ? (
        <>
          {users.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">Không tìm thấy ai.</p>
          ) : (
            <ul aria-busy={isPlaceholderData} className={cn(isPlaceholderData && 'opacity-60')}>
              {users.map((user) => {
                const isMe = user.id === me?.id
                const content = (
                  <>
                    <UserAvatar {...user} />
                    <span className="truncate font-semibold">{user.name}</span>
                    {isMe && <span className="text-sm text-muted-foreground">Bạn</span>}
                  </>
                )
                return (
                  <li key={user.id}>
                    {isMe ? (
                      <div className="flex items-center gap-3.5 px-3 py-2">{content}</div>
                    ) : (
                      <Link
                        to={paths.directMessage(user.id)}
                        state={{ user }}
                        className="flex items-center gap-3.5 rounded-2xl px-3 py-2 outline-ring hover:bg-accent focus-visible:outline-3"
                      >
                        {content}
                      </Link>
                    )}
                  </li>
                )
              })}
            </ul>
          )}
          {hasNextPage && !isPlaceholderData && (
            <LoadMore
              isLoading={isFetchingNextPage}
              isError={isFetchNextPageError}
              onLoad={() => void fetchNextPage()}
            />
          )}
        </>
      ) : error ? (
        <ErrorState message={error.message} onRetry={() => void refetch()} />
      ) : (
        <div className="space-y-3">
          {Array.from({ length: 5 }, (_, index) => (
            <Skeleton key={index} className="h-13 bg-accent" />
          ))}
        </div>
      )}
    </Pane>
  )
}

import { XIcon } from 'lucide-react'
import { useState } from 'react'

import { ErrorState } from '@/components/error-state'
import { LoadMore } from '@/components/load-more'
import { SearchInput } from '@/components/search-input'
import { Checkbox } from '@/components/ui/checkbox'
import { Spinner } from '@/components/ui/spinner'
import { UserAvatar } from '@/components/user-avatar'
import { useDebouncedValue } from '@/lib/use-debounced-value'
import { cn } from '@/lib/utils'

import { useUsers } from '../queries'
import type { User } from '../types'

/** Backend nhận tối đa 50 người mỗi lần. */
const MAX_SELECTED = 50

type UserPickerProps = {
  selected: User[]
  onChange: (users: User[]) => void
  /** Người không hiện ra để chọn: chính mình, hoặc người đã ở trong nhóm. */
  excludedIds: string[]
}

/** Tìm và chọn nhiều người. Người đã chọn được giữ lại khi đổi từ khoá. */
export function UserPicker({ selected, onChange, excludedIds }: UserPickerProps) {
  const [keyword, setKeyword] = useState('')
  const query = useUsers(useDebouncedValue(keyword.trim()))
  const users = [...new Map(query.data?.pages.flatMap((page) => page.items).map((user) => [user.id, user])).values()]
    .filter((user) => !excludedIds.includes(user.id))

  const remove = (id: string) => onChange(selected.filter((user) => user.id !== id))

  return (
    <div className="flex flex-col gap-3">
      <SearchInput
        label="Tìm theo tên"
        value={keyword}
        onValueChange={setKeyword}
        // Có thể nằm trong form (tạo nhóm): Enter ở ô tìm không được gửi form đó.
        onKeyDown={(event) => {
          if (event.key === 'Enter') event.preventDefault()
        }}
      />

      {selected.length > 0 && (
        <ul aria-label="Đã chọn" className="flex flex-wrap gap-2">
          {selected.map((user) => (
            <li key={user.id} className="flex max-w-full items-center rounded-full bg-primary-soft pl-3.5 text-sm font-medium">
              <span className="truncate">{user.name}</span>
              <button
                type="button"
                aria-label={`Bỏ chọn ${user.name}`}
                onClick={() => remove(user.id)}
                className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full outline-ring focus-visible:outline-3"
              >
                <XIcon className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {query.data ? (
        <>
          {users.length === 0 && !query.hasNextPage && (
            <p className="py-6 text-center text-sm text-muted-foreground">Không tìm thấy ai.</p>
          )}
          <ul className={cn(query.isPlaceholderData && 'opacity-60')}>
            {users.map((user) => {
              const checked = selected.some(({ id }) => id === user.id)
              return (
                <li key={user.id}>
                  <label className="flex cursor-pointer items-center gap-3.5 rounded-2xl px-3 py-2 hover:bg-accent has-disabled:cursor-default has-disabled:opacity-50">
                    <UserAvatar {...user} />
                    <span className="min-w-0 flex-1 truncate font-semibold">{user.name}</span>
                    <Checkbox
                      checked={checked}
                      disabled={!checked && selected.length >= MAX_SELECTED}
                      onCheckedChange={() => (checked ? remove(user.id) : onChange([...selected, user]))}
                      className="size-5 bg-white"
                    />
                  </label>
                </li>
              )
            })}
          </ul>
          {query.hasNextPage && !query.isPlaceholderData && (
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
        <Spinner className="mx-auto my-6 size-6 text-muted-foreground" />
      )}
    </div>
  )
}

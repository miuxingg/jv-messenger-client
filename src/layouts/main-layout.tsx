import { SquarePenIcon, UsersIcon } from 'lucide-react'
import { NavLink, Outlet, useMatch } from 'react-router'

import { BrandMark } from '@/components/brand'
import { paths } from '@/config/paths'
import { ConversationList } from '@/features/conversations/components/conversation-list'
import { useRealtime } from '@/features/conversations/use-realtime'
import { useUnreadTitle } from '@/features/conversations/use-unread-title'
import { UserMenu } from '@/features/users/components/user-menu'
import { cn } from '@/lib/utils'

/** Danh sách bên trái, nội dung bên phải. Điện thoại chỉ hiện một trong hai. */
export function MainLayout() {
  const atHome = !!useMatch(paths.home)
  const { isDisconnected } = useRealtime()
  useUnreadTitle()

  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      {isDisconnected && (
        <p role="status" data-offline-banner className="h-8 shrink-0 truncate bg-foreground px-4 py-1.5 text-center text-sm text-white">
          Mất kết nối trực tiếp, đang thử lại…
        </p>
      )}
      <div className="relative flex min-h-0 flex-1">
        <nav
          aria-label="Các cuộc trò chuyện"
          className={cn(
            'min-w-0 shrink-0 flex-col bg-sidebar text-sidebar-foreground tablet:flex tablet:w-75 desktop:w-90',
            atHome ? 'flex w-full' : 'hidden',
          )}
        >
          <div className="flex min-h-11 items-center gap-2.5 px-5 pt-4.5 pb-3.5">
            <BrandMark className="h-10 w-9 shrink-0" />
            <h1 className="font-heading text-[28px] leading-[1.1] font-extrabold tracking-[-0.03em]">DukeTalk</h1>
          </div>
          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
            <ConversationList />
          </div>
          <NavLink
            to={paths.users}
            className="flex min-h-14 shrink-0 items-center gap-2.5 px-5 text-[15px] font-semibold text-link -outline-offset-3 outline-ring hover:bg-sidebar-accent focus-visible:outline-3"
          >
            <SquarePenIcon className="size-5" />
            Nhắn tin cho người mới
          </NavLink>
          <NavLink
            to={paths.newGroup}
            className="flex min-h-14 shrink-0 items-center gap-2.5 px-5 text-[15px] font-semibold text-link -outline-offset-3 outline-ring hover:bg-sidebar-accent focus-visible:outline-3"
          >
            <UsersIcon className="size-5" />
            Tạo nhóm
          </NavLink>
        </nav>
        {/* Luôn ở góc trên bên phải; trên điện thoại chỉ hiện ở màn danh sách. */}
        <div className={cn('absolute top-3 right-4 z-10 tablet:block tablet:right-6 desktop:right-10', !atHome && 'hidden')}>
          <UserMenu />
        </div>
        <main className={cn('relative min-w-0 flex-1 flex-col bg-muted tablet:flex', atHome ? 'hidden' : 'flex')}>
          <Outlet />
        </main>
      </div>
    </div>
  )
}

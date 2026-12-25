import { ChevronDownIcon, LogOutIcon, UserPenIcon } from 'lucide-react'
import { Link } from 'react-router'

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { UserAvatar } from '@/components/user-avatar'
import { paths } from '@/config/paths'
import { logout } from '@/features/auth/mutations'

import { useCurrentUser } from '../queries'

const itemClass = 'min-h-11 cursor-pointer gap-2.5 rounded-xl px-3 text-[15px] font-medium'

export function UserMenu() {
  const { data: user } = useCurrentUser()
  if (!user) return null

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Menu tài khoản"
        className="flex h-11 cursor-pointer items-center gap-1 rounded-full pr-2 pl-1 text-link outline-ring hover:bg-accent focus-visible:outline-3 data-open:bg-accent"
      >
        <UserAvatar {...user} className="size-9 text-base" />
        <ChevronDownIcon className="size-4.5" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60 rounded-2xl p-1.5">
        <DropdownMenuLabel className="truncate px-3 py-2 text-[15px] font-semibold text-foreground">
          {user.name}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild className={itemClass}>
          <Link to={paths.profile}>
            <UserPenIcon className="size-5" />
            Cập nhật thông tin
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem className={itemClass} onSelect={logout}>
          <LogOutIcon className="size-5" />
          Đăng xuất
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

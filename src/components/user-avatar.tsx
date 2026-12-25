import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { getDefaultColor, getInitial } from '@/features/users/avatar-colors'
import { cn } from '@/lib/utils'

type UserAvatarProps = {
  id: string
  name: string
  /** Mã màu hoặc link ảnh. */
  avatar?: string | null
  className?: string
}

export function UserAvatar({ id, name, avatar, className }: UserAvatarProps) {
  const isColor = avatar?.startsWith('#')

  return (
    <Avatar aria-hidden="true" className={cn('size-13 text-xl after:hidden', className)}>
      {avatar && !isColor && <AvatarImage src={avatar} alt="" referrerPolicy="no-referrer" />}
      <AvatarFallback
        className="font-semibold text-foreground"
        style={{ backgroundColor: avatar && isColor ? avatar : getDefaultColor(id), fontSize: 'inherit' }}
      >
        {getInitial(name)}
      </AvatarFallback>
    </Avatar>
  )
}

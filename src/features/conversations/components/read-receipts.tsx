import { UserAvatar } from '@/components/user-avatar'

import type { Member } from '../types'

/** Nhóm đông thì chỉ hiện từng này người, còn lại gộp thành "+N". */
const MAX_AVATARS = 8

/** Avatar của những người đã xem tới tin ngay phía trên. */
export function ReadReceipts({ readers }: { readers: Member[] }) {
  const label = `${readers.map((reader) => reader.name).join(', ')} đã xem`
  const hiddenCount = readers.length - MAX_AVATARS

  return (
    // aria-live="off": khung tin là role="log", nếu không trình đọc màn hình sẽ đọc lại mỗi khi có người xem.
    <div aria-live="off" className="flex justify-end">
      <div role="img" aria-label={label} title={label} className="flex items-center gap-0.5 py-1">
        {readers.slice(0, MAX_AVATARS).map(({ userId, name, avatar }) => (
          <UserAvatar key={userId} id={userId} name={name} avatar={avatar} className="size-4 text-[9px]" />
        ))}
        {hiddenCount > 0 && <span className="pl-0.5 text-xs text-muted-foreground">+{hiddenCount}</span>}
      </div>
    </div>
  )
}

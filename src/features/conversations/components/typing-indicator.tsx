import type { Member } from '../types'
import { useTypingUserIds } from '../typing'

/** Dòng "… đang nhập" nằm trong khoảng trống cuối khung tin, nên lúc hiện hay ẩn không làm xê dịch các tin. */
export function TypingIndicator({ conversationId, members }: { conversationId: string; members: Member[] }) {
  const names = useTypingUserIds(conversationId).flatMap(
    (id) => members.find((member) => member.userId === id)?.name ?? [],
  )

  return (
    // Luôn có trong trang để trình đọc màn hình đọc được khi nội dung thay đổi.
    <div role="status" className="relative shrink-0">
      {names.length > 0 && (
        <p className="absolute bottom-0 left-0 flex h-5 max-w-full bg-muted px-3.5 text-[13px] leading-5 text-muted-foreground tablet:px-6 desktop:px-10">
          <span className="truncate">{names.length > 2 ? `${names.length} người` : names.join(' và ')}</span>
          <span className="shrink-0 whitespace-pre"> đang nhập…</span>
        </p>
      )}
    </div>
  )
}

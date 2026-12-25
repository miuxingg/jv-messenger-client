import { useInfiniteQuery } from '@tanstack/react-query'
import { useEffect } from 'react'
import { useMatch } from 'react-router'

import { paths } from '@/config/paths'
import { usePageVisible } from '@/lib/use-page-visible'

import { conversationQueries } from './queries'

const TITLE = 'DukeTalk'

/** Thêm chấm đỏ vào tên tab khi còn tin chưa đọc trong các cuộc trò chuyện đã tải. */
export function useUnreadTitle() {
  const isVisible = usePageVisible()
  const openId = useMatch(paths.conversation())?.params.conversationId
  // Cuộc trò chuyện đang xem đã có số tin mới ngay trên màn hình, hoặc sắp được đánh dấu đã đọc: bỏ qua để title không nháy.
  const readingId = isVisible ? openId : undefined

  const { data: hasUnread = false } = useInfiniteQuery({
    ...conversationQueries.list(),
    select: ({ pages }) =>
      pages.some((page) => page.items.some(({ id, unreadCount }) => unreadCount > 0 && id !== readingId)),
  })

  useEffect(() => {
    document.title = hasUnread ? `${TITLE} 🔴` : TITLE
    return () => {
      document.title = TITLE
    }
  }, [hasUnread])
}

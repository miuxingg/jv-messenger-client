import { useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { Navigate, useLocation, useNavigate, useParams } from 'react-router'

import { ErrorState } from '@/components/error-state'
import { PaneHeader } from '@/components/pane'
import { UserAvatar } from '@/components/user-avatar'
import { paths } from '@/config/paths'
import {
  ThreadSpinner,
  type ThreadLocationState,
} from '@/features/conversations/components/conversation-thread'
import { MessageComposer } from '@/features/conversations/components/message-composer'
import { getDraftKey, moveDraft } from '@/features/conversations/drafts'
import { conversationQueries } from '@/features/conversations/queries'
import type { User } from '@/features/users/types'

/** Mở cuộc trò chuyện với một người. Chưa có thì soạn tin đầu tiên, backend sẽ tạo khi gửi. */
export default function DirectMessagePage() {
  const { userId = '' } = useParams()
  const navigate = useNavigate()
  const { user } = (useLocation().state ?? {}) as { user?: User }
  const { data: conversation, error, refetch } = useQuery(conversationQueries.direct(userId))

  // Đã soạn tin ở đây thì sang cuộc trò chuyện vừa tạo vẫn gõ tiếp được. Socket có thể báo về
  // trước cả response của tin vừa gửi, nên cả hai đường chuyển trang đều phải truyền state này.
  const [composingFor, setComposingFor] = useState<string>()
  if (conversation === null && composingFor !== userId) setComposingFor(userId)
  const threadState = { focusComposer: composingFor === userId } satisfies ThreadLocationState

  // Người kia nhắn trước trong lúc mình đang soạn: mang phần đang soạn sang cuộc trò chuyện đó.
  const conversationId = conversation?.id
  useEffect(() => {
    if (conversationId) moveDraft(getDraftKey({ recipientId: userId }), conversationId)
  }, [conversationId, userId])

  if (conversation) return <Navigate to={paths.conversation(conversation.id)} replace state={threadState} />
  if (error) {
    return (
      <>
        <PaneHeader title="Trò chuyện" />
        <ErrorState message={error.message} onRetry={() => void refetch()} />
      </>
    )
  }
  if (conversation === undefined) return <ThreadSpinner />
  // Backend chưa có API lấy tên theo id, nên mở thẳng bằng link thì quay về trang tìm người.
  if (!user) return <Navigate to={paths.users} replace />

  return (
    <>
      <PaneHeader
        title={user.name}
        avatar={<UserAvatar {...user} className="size-11 text-lg" />}
      />
      <p className="flex flex-1 items-center justify-center p-6 text-center text-muted-foreground">
        Gửi lời chào tới {user.name} nhé.
      </p>
      <MessageComposer
        key={userId}
        target={{ recipientId: userId }}
        onSent={(message) => void navigate(paths.conversation(message.conversationId), { replace: true, state: threadState })}
      />
    </>
  )
}

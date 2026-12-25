import { useParams } from 'react-router'

import { ConversationThread } from '@/features/conversations/components/conversation-thread'

export default function ConversationPage() {
  const { conversationId = '' } = useParams()
  // key: đổi cuộc trò chuyện thì bỏ vị trí cuộn và tin đang sửa của cuộc cũ.
  return <ConversationThread key={conversationId} conversationId={conversationId} />
}

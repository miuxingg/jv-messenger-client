import { useParams } from 'react-router'

import { ConversationThread } from '@/features/conversations/components/conversation-thread'

export default function ConversationPage() {
  const { conversationId = '' } = useParams()
  // key: đổi cuộc trò chuyện thì bỏ tin đang soạn và vị trí cuộn cũ.
  return <ConversationThread key={conversationId} conversationId={conversationId} />
}

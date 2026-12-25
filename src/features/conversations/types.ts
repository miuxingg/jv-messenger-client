import type { Attachment } from '@/features/attachments/types'
import type { User } from '@/features/users/types'

export type Message = {
  id: string
  conversationId: string
  /** Tăng dần trong một cuộc trò chuyện, dùng để phân trang và đánh dấu đã đọc. */
  seq: number
  type: 'TEXT' | 'GROUP_RENAMED' | 'MEMBER_ADDED' | 'MEMBER_LEFT'
  sender: User
  content: string | null
  /** Backend chỉ trả id, không kèm nội dung của tin được trả lời. */
  replyToId: string | null
  metadata: { newName?: string | null; users?: User[] } | null
  attachments: Attachment[]
  createdAt: string
  editedAt: string | null
  deletedAt: string | null
}

export type Conversation = {
  id: string
  type: 'DIRECT' | 'GROUP'
  name: string | null
  /** Tối đa 3 người, dùng để đặt tên cho nhóm chưa có tên. */
  otherMembers: User[]
  memberCount: number
  otherUser: User | null
  lastMessage: Message | null
  lastReadSeq: number
  unreadCount: number
  lastActivityAt: string
}

export type Member = {
  userId: string
  name: string
  avatar: string | null
  role: 'OWNER' | 'MEMBER'
  joinedAt: string
  /** seq của tin mới nhất người này đã xem. */
  lastReadSeq: number
}

export type ConversationDetail = { conversation: Conversation; members: Member[] }
export type ConversationPage = { items: Conversation[]; hasMore: boolean }
/** items xếp từ cũ tới mới. */
export type MessagePage = { items: Message[]; hasMore: boolean }

export type SendMessageInput = {
  /** Gửi lại cùng một id thì backend không tạo thêm tin. */
  clientMessageId: string
  content: string
  attachmentIds: string[]
  replyToId?: string
}

export type CreateGroupInput = { name?: string; memberIds: string[] }

/** Tin gửi vào cuộc trò chuyện có sẵn, hoặc tin đầu tiên gửi cho một người. */
export type MessageTarget = { conversationId: string } | { recipientId: string }

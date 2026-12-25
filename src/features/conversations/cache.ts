import type { InfiniteData, QueryClient } from '@tanstack/react-query'

import { conversationQueries } from './queries'
import type { Conversation, Message, MessagePage } from './types'

/** Sửa một cuộc trò chuyện ở mọi nơi đang lưu nó. Trả về false nếu danh sách chưa có. */
export function patchConversation(
  queryClient: QueryClient,
  id: string,
  patch: (conversation: Conversation) => Conversation,
) {
  let found = false

  queryClient.setQueryData(conversationQueries.list().queryKey, (data) => {
    if (!data) return data
    const pages = data.pages.map((page) => ({
      ...page,
      items: page.items.map((item) => {
        if (item.id !== id) return item
        found = true
        return patch(item)
      }),
    }))
    return { ...data, pages }
  })
  queryClient.setQueryData(
    conversationQueries.detail(id).queryKey,
    (data) => data && { ...data, conversation: patch(data.conversation) },
  )

  return found
}

const mapMessages = (data: InfiniteData<MessagePage, number | undefined>, change: (message: Message) => Message) => ({
  ...data,
  pages: data.pages.map((page) => ({ ...page, items: page.items.map(change) })),
})

/** Thêm tin mới. Gọi được nhiều lần cho cùng một tin: nó tới từ cả response lẫn socket. */
export function addMessage(queryClient: QueryClient, message: Message, myId: string | undefined) {
  const { conversationId, seq } = message
  const { queryKey } = conversationQueries.messages(conversationId)

  let needsRefetch = queryClient.isFetching({ queryKey }) > 0
  queryClient.setQueryData(queryKey, (data) => {
    if (!data) return data
    if (data.pages.some((page) => page.items.some((item) => item.id === message.id))) return data

    const [newest, ...older] = data.pages
    if (seq === (newest.items.at(-1)?.seq ?? 0) + 1) {
      return { ...data, pages: [{ ...newest, items: [...newest.items, message] }, ...older] }
    }
    // Hụt số thứ tự: có tin bị lỡ, hoặc hai tin tới không đúng thứ tự.
    needsRefetch = true
    return data
  })
  if (needsRefetch) void queryClient.invalidateQueries({ queryKey })

  // Người gửi được tính là đã xem tới tin của mình, backend không báo riêng.
  setMemberRead(queryClient, conversationId, message.sender.id, seq)

  const found = patchConversation(queryClient, conversationId, (conversation) => {
    if (conversation.lastMessage && conversation.lastMessage.seq >= seq) return conversation
    const lastReadSeq = message.sender.id === myId ? seq : conversation.lastReadSeq
    return {
      ...conversation,
      lastMessage: message,
      lastActivityAt: message.createdAt,
      lastReadSeq,
      unreadCount: seq - lastReadSeq,
    }
  })
  // Cuộc trò chuyện mới, hoặc nằm ở trang chưa tải.
  if (!found) {
    void queryClient.invalidateQueries({ queryKey: conversationQueries.list().queryKey })
    void queryClient.invalidateQueries({ queryKey: conversationQueries.directAll() })
  }
}

/** Tin đã sửa hoặc đã xoá. */
export function replaceMessage(queryClient: QueryClient, message: Message) {
  queryClient.setQueryData(
    conversationQueries.messages(message.conversationId).queryKey,
    (data) => data && mapMessages(data, (item) => (item.id === message.id ? message : item)),
  )
  patchConversation(queryClient, message.conversationId, (conversation) =>
    conversation.lastMessage?.id === message.id ? { ...conversation, lastMessage: message } : conversation,
  )
  void queryClient.invalidateQueries({ queryKey: conversationQueries.searchAll(message.conversationId) })
}

export function setLastRead(queryClient: QueryClient, conversationId: string, seq: number) {
  patchConversation(queryClient, conversationId, (conversation) => {
    if (conversation.lastReadSeq >= seq) return conversation
    const lastSeq = conversation.lastReadSeq + conversation.unreadCount
    return { ...conversation, lastReadSeq: seq, unreadCount: Math.max(0, lastSeq - seq) }
  })
}

/** Một thành viên đã xem tới tin có số thứ tự seq. Các lần báo có thể tới không đúng thứ tự. */
export function setMemberRead(queryClient: QueryClient, conversationId: string, userId: string, seq: number) {
  const { queryKey } = conversationQueries.detail(conversationId)
  // Đang tải lại thì response có thể cũ hơn sự kiện này và ghi đè lên nó.
  const needsRefetch = queryClient.isFetching({ queryKey }) > 0

  queryClient.setQueryData(queryKey, (data) => {
    if (!data?.members.some((member) => member.userId === userId && member.lastReadSeq < seq)) return data
    const members = data.members.map((member) =>
      member.userId === userId ? { ...member, lastReadSeq: seq } : member,
    )
    return { ...data, members }
  })
  if (needsRefetch) void queryClient.invalidateQueries({ queryKey })
}

/** Nhóm vừa được tạo, đổi tên hoặc đổi thành viên. */
export function refreshConversation(queryClient: QueryClient, id: string) {
  void queryClient.invalidateQueries({ queryKey: conversationQueries.list().queryKey })
  void queryClient.invalidateQueries({ queryKey: conversationQueries.detail(id).queryKey })
}

/** Đã rời nhóm: gọi sau khi rời khỏi màn hình của nhóm đó. */
export function removeConversation(queryClient: QueryClient, id: string) {
  queryClient.removeQueries({ queryKey: conversationQueries.messages(id).queryKey })
  queryClient.removeQueries({ queryKey: conversationQueries.detail(id).queryKey })
  void queryClient.invalidateQueries({ queryKey: conversationQueries.list().queryKey })
}

import { useMutation, useQueryClient, type QueryClient } from '@tanstack/react-query'

import { userQueries } from '@/features/users/queries'

import { conversationsApi, groupsApi, messagesApi } from './api'
import { addMessage, patchConversation, replaceMessage, setLastRead } from './cache'
import { getDraftKey } from './drafts'
import { conversationQueries } from './queries'
import type { ConversationDetail, Message, MessageTarget, SendMessageInput } from './types'

// Socket cũng gửi lại các thay đổi của chính mình. Vẫn cập nhật ngay từ response để không phụ thuộc vào socket.

export function useSendMessage(target: MessageTarget) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: SendMessageInput) => messagesApi.send(target, input),
    // Gửi lần lượt, để các tin gửi liền nhau tới đúng thứ tự.
    scope: { id: `send:${getDraftKey(target)}` },
    // Đang mất mạng thì báo lỗi ngay, không treo tin chờ có mạng.
    networkMode: 'always',
    onSuccess: (message) =>
      addMessage(queryClient, message, queryClient.getQueryData(userQueries.me().queryKey)?.id),
  })
}

export function useEditMessage() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ message, content }: { message: Message; content: string }) => messagesApi.edit(message, content),
    onSuccess: (message) => replaceMessage(queryClient, message),
  })
}

export function useDeleteMessage() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (message: Message) => messagesApi.remove(message),
    onSuccess: (_, message) =>
      replaceMessage(queryClient, {
        ...message,
        content: null,
        attachments: [],
        deletedAt: new Date().toISOString(),
      }),
  })
}

export function useMarkRead(conversationId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (seq: number) => conversationsApi.markRead(conversationId, seq),
    onSuccess: (_, seq) => setLastRead(queryClient, conversationId, seq),
    // Chạy ngầm; lần mở sau sẽ tự thử lại.
    meta: { skipErrorToast: true },
  })
}

function applyDetail(queryClient: QueryClient, detail: ConversationDetail) {
  const { id } = detail.conversation
  queryClient.setQueryData(conversationQueries.detail(id).queryKey, detail)
  patchConversation(queryClient, id, () => detail.conversation)
  // Đổi nhóm sinh ra tin hệ thống, nhưng response không kèm tin đó.
  void queryClient.invalidateQueries({ queryKey: conversationQueries.messages(id).queryKey })
}

export function useCreateGroup() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: groupsApi.create,
    onSuccess: (detail) => {
      applyDetail(queryClient, detail)
      void queryClient.invalidateQueries({ queryKey: conversationQueries.list().queryKey })
    },
  })
}

export function useRenameGroup(id: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (name: string) => groupsApi.rename(id, name),
    onSuccess: (detail) => applyDetail(queryClient, detail),
  })
}

export function useAddMembers(id: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (userIds: string[]) => groupsApi.addMembers(id, userIds),
    onSuccess: (detail) => applyDetail(queryClient, detail),
  })
}

export function useLeaveGroup(id: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => groupsApi.leave(id),
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: conversationQueries.messages(id).queryKey })
      void queryClient.invalidateQueries({ queryKey: conversationQueries.list().queryKey })
    },
  })
}

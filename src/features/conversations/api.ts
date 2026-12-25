import { api } from '@/lib/axios'

import type {
  Conversation,
  ConversationDetail,
  ConversationPage,
  CreateGroupInput,
  Message,
  MessagePage,
  MessageTarget,
  SendMessageInput,
} from './types'

export const conversationsApi = {
  list: (before?: string, signal?: AbortSignal) =>
    api.get<ConversationPage>('/conversation', { params: { before }, signal }).then((res) => res.data),

  detail: (id: string, signal?: AbortSignal) =>
    api.get<ConversationDetail>(`/conversation/${id}`, { signal }).then((res) => res.data),

  /** null khi hai người chưa từng nhắn tin. */
  direct: (userId: string, signal?: AbortSignal) =>
    api
      .get<{ conversation: Conversation | null }>('/conversation/direct', { params: { userId }, signal })
      .then((res) => res.data.conversation ?? null),

  markRead: (id: string, seq: number) => api.put<void>(`/conversation/${id}/read`, { seq }),
}

export const messagesApi = {
  list: (conversationId: string, beforeSeq?: number, signal?: AbortSignal) =>
    api
      .get<MessagePage>(`/conversation/${conversationId}/messages`, { params: { beforeSeq }, signal })
      .then((res) => res.data),

  /** Kết quả xếp từ mới tới cũ. */
  search: (conversationId: string, q: string, beforeSeq?: number, signal?: AbortSignal) =>
    api
      .get<MessagePage>(`/conversation/${conversationId}/messages/search`, { params: { q, beforeSeq }, signal })
      .then((res) => res.data),

  send: (target: MessageTarget, { replyToId, ...input }: SendMessageInput) =>
    ('conversationId' in target
      ? api.post<Message>(`/conversation/${target.conversationId}/messages`, { ...input, replyToId })
      : api.post<Message>('/conversation/direct/messages', { ...input, recipientId: target.recipientId })
    ).then((res) => res.data),

  edit: ({ conversationId, id }: Message, content: string) =>
    api.patch<Message>(`/conversation/${conversationId}/messages/${id}`, { content }).then((res) => res.data),

  remove: ({ conversationId, id }: Message) => api.delete<void>(`/conversation/${conversationId}/messages/${id}`),
}

export const groupsApi = {
  create: (input: CreateGroupInput) => api.post<ConversationDetail>('/conversation', input).then((res) => res.data),

  rename: (id: string, name: string) =>
    api.patch<ConversationDetail>(`/conversation/${id}`, { name }).then((res) => res.data),

  addMembers: (id: string, userIds: string[]) =>
    api.post<ConversationDetail>(`/conversation/${id}/members`, { userIds }).then((res) => res.data),

  leave: (id: string) => api.delete<void>(`/conversation/${id}/members/me`),
}

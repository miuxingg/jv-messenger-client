import { infiniteQueryOptions, queryOptions } from '@tanstack/react-query'

import { conversationsApi, messagesApi } from './api'
import type { Conversation } from './types'

/** Socket đẩy tin mới lên đầu nhưng không đổi chỗ trong cache, nên phần tử cuối trang chưa chắc cũ nhất. */
const oldestActivity = (items: Conversation[]) =>
  items.map((item) => item.lastActivityAt).reduce((a, b) => (Date.parse(b) <= Date.parse(a) ? b : a))

export const conversationQueries = {
  all: () => ['conversations'] as const,

  // Dữ liệu chat đổi liên tục, nên staleTime: 0 để tải lại mỗi khi mở hoặc quay về tab.
  list: () =>
    infiniteQueryOptions({
      queryKey: [...conversationQueries.all(), 'list'],
      queryFn: ({ pageParam, signal }) => conversationsApi.list(pageParam, signal),
      initialPageParam: undefined as string | undefined,
      getNextPageParam: (page) => (page.hasMore ? oldestActivity(page.items) : undefined),
      staleTime: 0,
    }),

  detail: (id: string) =>
    queryOptions({
      queryKey: [...conversationQueries.all(), 'detail', id],
      queryFn: ({ signal }) => conversationsApi.detail(id, signal),
      staleTime: 0,
    }),

  directAll: () => [...conversationQueries.all(), 'direct'] as const,

  direct: (userId: string) =>
    queryOptions({
      queryKey: [...conversationQueries.directAll(), userId],
      queryFn: ({ signal }) => conversationsApi.direct(userId, signal),
      staleTime: 0,
    }),

  /** Trang đầu là các tin mới nhất, trang sau là tin cũ hơn. */
  messages: (id: string) =>
    infiniteQueryOptions({
      queryKey: [...conversationQueries.all(), 'messages', id],
      queryFn: ({ pageParam, signal }) => messagesApi.list(id, pageParam, signal),
      initialPageParam: undefined as number | undefined,
      getNextPageParam: (page) => (page.hasMore ? page.items[0]?.seq : undefined),
      staleTime: 0,
    }),

  searchAll: (id: string) => [...conversationQueries.all(), 'search', id] as const,

  search: (id: string, keyword: string) =>
    infiniteQueryOptions({
      queryKey: [...conversationQueries.searchAll(id), keyword],
      queryFn: ({ pageParam, signal }) => messagesApi.search(id, keyword, pageParam, signal),
      initialPageParam: undefined as number | undefined,
      getNextPageParam: (page) => (page.hasMore ? page.items.at(-1)?.seq : undefined),
      enabled: keyword !== '',
    }),
}

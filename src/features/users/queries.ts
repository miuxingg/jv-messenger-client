import { infiniteQueryOptions, keepPreviousData, queryOptions, useInfiniteQuery, useQuery } from '@tanstack/react-query'

import { usersApi } from './api'

const PAGE_SIZE = 20

export const userQueries = {
  all: () => ['users'] as const,

  me: () =>
    queryOptions({
      queryKey: [...userQueries.all(), 'me'],
      queryFn: ({ signal }) => usersApi.me(signal),
      staleTime: 5 * 60_000,
    }),

  list: (name: string) =>
    infiniteQueryOptions({
      queryKey: [...userQueries.all(), 'list', name],
      queryFn: ({ pageParam, signal }) => usersApi.find({ name, page: pageParam, pageSize: PAGE_SIZE }, signal),
      initialPageParam: 1,
      getNextPageParam: ({ total }, _pages, page) => (page * PAGE_SIZE < total ? page + 1 : undefined),
      placeholderData: keepPreviousData,
    }),
}

export const useCurrentUser = () => useQuery(userQueries.me())

export const useUsers = (name: string) => useInfiniteQuery(userQueries.list(name))

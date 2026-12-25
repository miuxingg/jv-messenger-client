import { MutationCache, QueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

import { ApiError } from '@/lib/api-error'
import { session } from '@/lib/session'

declare module '@tanstack/react-query' {
  interface Register {
    mutationMeta: {
      /** Đặt true khi màn hình tự hiển thị lỗi (ví dụ lỗi trong form). */
      skipErrorToast?: boolean
    }
  }
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      retry: (failureCount, error) => {
        // Lỗi 4xx có thử lại cũng không khác.
        const isClientError = error instanceof ApiError && !!error.status && error.status < 500
        return !isClientError && failureCount < 2
      },
    },
  },
  mutationCache: new MutationCache({
    onError: (error, _variables, _onMutateResult, mutation) => {
      if (!mutation.meta?.skipErrorToast) toast.error(error.message)
    },
  }),
})

// Đổi phiên thì bỏ cache cũ, để người dùng sau không thấy dữ liệu của người dùng trước.
session.subscribe(() => {
  if (session.get()) void queryClient.resetQueries()
  else queryClient.clear()
})

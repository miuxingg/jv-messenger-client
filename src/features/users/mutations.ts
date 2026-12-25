import { useMutation, useQueryClient } from '@tanstack/react-query'

import { usersApi } from './api'
import { userQueries } from './queries'

export function useUpdateMe() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: usersApi.updateMe,
    onSuccess: (user) => {
      queryClient.setQueryData(userQueries.me().queryKey, user)
      // Danh sách người dùng cũng chứa tên và ảnh của mình.
      void queryClient.invalidateQueries({ queryKey: [...userQueries.all(), 'list'] })
    },
    meta: { skipErrorToast: true },
  })
}

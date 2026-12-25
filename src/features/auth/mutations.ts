import { useMutation } from '@tanstack/react-query'

import { session } from '@/lib/session'

import { authApi } from './api'

// Có phiên là GuestRoute tự chuyển vào màn hình private, không cần navigate ở đây.

export const useLogin = () =>
  useMutation({
    mutationFn: authApi.login,
    onSuccess: (tokens) => session.start(tokens),
    meta: { skipErrorToast: true },
  })

export const useRegister = () =>
  useMutation({
    mutationFn: authApi.register,
    onSuccess: (tokens) => session.start(tokens),
    meta: { skipErrorToast: true },
  })

/** Backend chưa có API logout, nên chỉ xoá token ở client. Cache được dọn trong query-client. */
export const logout = () => session.logout()

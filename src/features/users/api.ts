import { api } from '@/lib/axios'
import type { PageResponse } from '@/types/api'

import type { FindUsersParams, UpdateMeInput, User } from './types'

export const usersApi = {
  me: (signal?: AbortSignal) => api.get<User>('/user/me', { signal }).then((res) => res.data),

  updateMe: (input: UpdateMeInput) => api.patch<User>('/user/me', input).then((res) => res.data),

  find: (params: FindUsersParams, signal?: AbortSignal) =>
    api.get<PageResponse<User>>('/user', { params, signal }).then((res) => res.data),
}

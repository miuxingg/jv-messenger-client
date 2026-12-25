import { api } from '@/lib/axios'

import type { LoginInput, RegisterInput } from './schemas'
import type { TokenResponse } from './types'

export const authApi = {
  login: (input: LoginInput) =>
    api.post<TokenResponse>('/auth/login', input).then((res) => res.data),

  register: (input: RegisterInput) =>
    api.post<TokenResponse>('/auth/register', input).then((res) => res.data),
}

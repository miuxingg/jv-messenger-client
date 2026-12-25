import axios from 'axios'

import { env } from '@/config/env'
import { ApiError } from '@/lib/api-error'
import { session, type Tokens } from '@/lib/session'

declare module 'axios' {
  interface InternalAxiosRequestConfig {
    /** Đã gửi lại một lần sau khi gia hạn token. */
    isRetry?: boolean
  }
}

const baseConfig = { baseURL: env.apiBaseUrl, timeout: 15_000 }

export const api = axios.create(baseConfig)

/** Lần gia hạn đang chạy, để nhiều request cùng gặp 401 chỉ gia hạn một lần. */
let renewing: Promise<void> | null = null

async function renewSession() {
  const current = session.get()
  if (!current) return

  try {
    // Dùng axios gốc để lỗi 401 của chính request này không quay lại interceptor bên dưới.
    const { data } = await axios.post<Tokens>('/auth/refresh', { refreshToken: current.refreshToken }, baseConfig)
    // Trong lúc chờ có thể đã đăng xuất hoặc đăng nhập tài khoản khác.
    if (session.get()?.id === current.id) session.renew(data)
  } catch (error) {
    // Chỉ kết thúc phiên khi backend từ chối refresh token. Mất mạng thì giữ phiên để thử lại sau.
    const latest = session.get()
    const isRejected = axios.isAxiosError(error) && error.response?.status === 401
    if (isRejected && latest?.refreshToken === current.refreshToken) session.end()
    if (!isRejected) throw error
  }
}

api.interceptors.request.use((config) => {
  const token = session.get()?.accessToken
  if (token) config.headers.set('Authorization', `Bearer ${token}`)
  return config
})

api.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    // Request bị huỷ: giữ nguyên lỗi để React Query tự xử lý.
    if (!axios.isAxiosError(error) || axios.isCancel(error)) throw error

    const { config, response } = error
    const sent = config?.headers.get('Authorization')
    if (!config || response?.status !== 401 || !sent || config.isRetry) throw ApiError.fromAxios(error)

    // Token vừa được request khác hoặc tab khác gia hạn thì chỉ cần gửi lại.
    if (sent === `Bearer ${session.get()?.accessToken}`) {
      renewing ??= renewSession().finally(() => (renewing = null))
      try {
        await renewing
      } catch (renewError) {
        throw axios.isAxiosError(renewError) ? ApiError.fromAxios(renewError) : renewError
      }
    }
    if (!session.get()) throw ApiError.fromAxios(error)

    config.isRetry = true
    return api(config)
  },
)

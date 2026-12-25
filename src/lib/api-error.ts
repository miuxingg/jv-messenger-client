import type { AxiosError } from 'axios'

import { ERROR_MESSAGES } from '@/lib/error-messages'

export type FieldViolation = { field: string; message: string }

/** Khớp với ErrorResponse của backend. */
type ErrorResponse = {
  status: number
  code: string
  message: string
  requestId?: string
  errors?: FieldViolation[]
}

export class ApiError extends Error {
  /** undefined khi không nhận được phản hồi (mất mạng, timeout). */
  readonly status?: number
  readonly code?: string
  readonly requestId?: string
  readonly fieldErrors: FieldViolation[]

  constructor(message: string, response?: Partial<ErrorResponse>) {
    super(message)
    this.name = 'ApiError'
    this.status = response?.status
    this.code = response?.code
    this.requestId = response?.requestId
    this.fieldErrors = response?.errors ?? []
  }

  static fromAxios(error: AxiosError<Partial<ErrorResponse>>) {
    if (!error.response) {
      return new ApiError('Không kết nối được tới máy chủ. Vui lòng thử lại.')
    }

    // Proxy/gateway có thể trả về body không phải JSON của backend.
    const { data, status } = error.response
    const body = data && typeof data === 'object' ? data : {}
    const message = ERROR_MESSAGES[body.code ?? ''] ?? body.message ?? 'Đã có lỗi xảy ra. Vui lòng thử lại.'
    return new ApiError(message, { ...body, status })
  }
}

import axios from 'axios'

import { ApiError } from '@/lib/api-error'
import { api } from '@/lib/axios'

import type { Attachment, AttachmentUpload } from './types'

/** Lấy url mới khi url cũ sắp hết hạn. */
export const getAttachment = (id: string, signal?: AbortSignal) =>
  api.get<Attachment>(`/attachments/${id}/url`, { signal }).then((res) => res.data)

/** Xin URL, đẩy file thẳng lên storage, rồi báo backend kiểm tra. */
export async function uploadAttachment(file: File): Promise<Attachment> {
  const { data: upload } = await api.post<AttachmentUpload>('/attachments', {
    fileName: file.name,
    mimeType: file.type || 'application/octet-stream',
    sizeBytes: file.size,
  })

  // Dùng axios gốc: không được gửi token của mình sang storage, và file lớn cần hơn 15 giây.
  await axios.put(upload.uploadUrl, file, { headers: { 'Content-Type': upload.contentType } }).catch(() => {
    throw new ApiError('Tải tệp lên không thành công.')
  })

  const { data } = await api.post<Attachment>(`/attachments/${upload.id}/complete`, undefined, { timeout: 60_000 })
  return data
}

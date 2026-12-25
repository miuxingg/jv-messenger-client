export type Attachment = {
  id: string
  type: 'IMAGE' | 'FILE'
  fileName: string
  mimeType: string
  sizeBytes: number
  width: number | null
  height: number | null
  url: string
  /** null khi không có thumbnail: dùng url. */
  thumbnailUrl: string | null
  /** url và thumbnailUrl hết hạn lúc này. */
  urlExpiresAt: string
}

export type AttachmentUpload = { id: string; uploadUrl: string; contentType: string; expiresAt: string }

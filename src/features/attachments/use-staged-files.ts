import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'

import { randomUuid } from '@/lib/uuid'

import { uploadAttachment } from './api'

/** Giới hạn của backend: SendMessageRequest và app.attachment. */
const MAX_FILES = 10
const MAX_IMAGE_SIZE = 10 * 1024 * 1024
const MAX_FILE_SIZE = 25 * 1024 * 1024
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']

export type StagedFile = {
  key: string
  name: string
  sizeBytes: number
  previewUrl?: string
  attachmentId?: string
  error?: string
}

/** Thu hồi ảnh xem trước của các tệp không còn dùng nữa. */
export const releasePreviews = (files: StagedFile[]) =>
  files.forEach(({ previewUrl }) => previewUrl && URL.revokeObjectURL(previewUrl))

/**
 * Các tệp đã chọn và đang chờ gửi. Tệp được tải lên ngay khi chọn.
 * setFiles phải gọi được cả khi component đã gỡ, vì tệp có thể tải xong sau đó.
 */
export function useStagedFiles(files: StagedFile[], setFiles: (change: (files: StagedFile[]) => StagedFile[]) => void) {
  const { mutateAsync: upload } = useMutation({ mutationFn: uploadAttachment, meta: { skipErrorToast: true } })

  const update = (key: string, patch: Partial<StagedFile>) =>
    setFiles((current) => current.map((file) => (file.key === key ? { ...file, ...patch } : file)))

  const add = (picked: File[]) => {
    const accepted = picked.slice(0, MAX_FILES - files.length)
    if (accepted.length < picked.length) toast.error(`Mỗi tin chỉ gửi được tối đa ${MAX_FILES} tệp.`)

    for (const file of accepted) {
      const isImage = IMAGE_TYPES.includes(file.type)
      const limit = isImage ? MAX_IMAGE_SIZE : MAX_FILE_SIZE
      if (file.size === 0 || file.size > limit) {
        toast.error(file.size ? `${file.name} vượt quá ${limit / 1024 / 1024} MB.` : `${file.name} là tệp rỗng.`)
        continue
      }

      const key = randomUuid()
      const previewUrl = isImage ? URL.createObjectURL(file) : undefined

      setFiles((current) => [...current, { key, name: file.name, sizeBytes: file.size, previewUrl }])
      upload(file).then(
        (attachment) => update(key, { attachmentId: attachment.id }),
        (error: Error) => update(key, { error: error.message }),
      )
    }
  }

  const remove = (key: string) => {
    releasePreviews(files.filter((file) => file.key === key))
    setFiles((current) => current.filter((file) => file.key !== key))
  }

  return { add, remove }
}

import { useMutation } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'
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

/** Các tệp đã chọn và đang chờ gửi. Tệp được tải lên ngay khi chọn. */
export function useStagedFiles() {
  const [files, setFiles] = useState<StagedFile[]>([])
  const previews = useRef(new Set<string>())
  const { mutateAsync: upload } = useMutation({ mutationFn: uploadAttachment, meta: { skipErrorToast: true } })

  useEffect(() => {
    const urls = previews.current
    return () => urls.forEach((url) => URL.revokeObjectURL(url))
  }, [])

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
      if (previewUrl) previews.current.add(previewUrl)

      setFiles((current) => [...current, { key, name: file.name, sizeBytes: file.size, previewUrl }])
      upload(file).then(
        (attachment) => update(key, { attachmentId: attachment.id }),
        (error: Error) => update(key, { error: error.message }),
      )
    }
  }

  const release = (removed: StagedFile[]) => {
    for (const { previewUrl } of removed) {
      if (!previewUrl) continue
      URL.revokeObjectURL(previewUrl)
      previews.current.delete(previewUrl)
    }
  }

  const remove = (key: string) => {
    release(files.filter((file) => file.key === key))
    setFiles((current) => current.filter((file) => file.key !== key))
  }

  const clear = () => {
    release(files)
    setFiles([])
  }

  return { files, add, remove, clear }
}

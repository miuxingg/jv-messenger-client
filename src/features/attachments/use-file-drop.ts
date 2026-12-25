import { useEffect, useEffectEvent, useState } from 'react'
import { toast } from 'sonner'

type FileDropOptions = { disabled: boolean; onDrop: (files: File[]) => void }

/**
 * Nhận tệp kéo từ ngoài vào, thả ở đâu trong cửa sổ cũng được. Trả về true trong lúc đang kéo.
 * Khi disabled vẫn chặn trình duyệt tự mở tệp, vì như vậy sẽ mất tin đang soạn.
 */
export function useFileDrop({ disabled, onDrop }: FileDropOptions) {
  const [isDragging, setIsDragging] = useState(false)

  const handleDrop = useEffectEvent((data: DataTransfer) => {
    if (disabled) return
    const entries = Array.from(data.items).filter((item) => item.kind === 'file')
    // Thư mục cũng nằm trong data.files, nhưng không đọc được như một tệp.
    const files = entries
      .filter((item) => !item.webkitGetAsEntry()?.isDirectory)
      .flatMap((item) => item.getAsFile() ?? [])
    if (files.length < entries.length) toast.error('Không gửi được thư mục, bạn hãy chọn từng tệp.')
    if (files.length > 0) onDrop(files)
  })

  const handleOver = useEffectEvent((data: DataTransfer) => {
    data.dropEffect = disabled ? 'none' : 'copy'
  })

  useEffect(() => {
    const controller = new AbortController()
    const options = { signal: controller.signal }
    // Kéo một ảnh có sẵn trong trang cũng được trình duyệt coi là kéo tệp.
    let fromPage = false
    let lastEntered: EventTarget | null = null

    const listen = (type: 'dragenter' | 'dragover' | 'drop', handle: (event: DragEvent, data: DataTransfer) => void) =>
      window.addEventListener(
        type,
        (event) => {
          if (fromPage || !event.dataTransfer?.types.includes('Files')) return
          event.preventDefault()
          handle(event, event.dataTransfer)
        },
        options,
      )

    listen('dragenter', (event) => {
      lastEntered = event.target
      setIsDragging(true)
    })
    listen('dragover', (_, data) => handleOver(data))
    listen('drop', (_, data) => {
      setIsDragging(false)
      handleDrop(data)
    })
    // Đi từ phần tử này sang phần tử khác: dragenter của cái mới đến trước dragleave của cái cũ.
    window.addEventListener('dragleave', (event) => event.target === lastEntered && setIsDragging(false), options)
    window.addEventListener('dragstart', () => (fromPage = true), options)
    window.addEventListener('dragend', () => (fromPage = false), options)

    return () => controller.abort()
  }, [])

  return isDragging && !disabled
}

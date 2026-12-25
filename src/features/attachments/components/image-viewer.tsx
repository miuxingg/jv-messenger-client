import { XIcon } from 'lucide-react'
import { Dialog as DialogPrimitive } from 'radix-ui'
import { useEffect, useRef, useState, type ReactElement } from 'react'
import { useLocation, useNavigate } from 'react-router'

import { Dialog, DialogClose, DialogOverlay, DialogPortal, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Spinner } from '@/components/ui/spinner'

import type { Attachment } from '../types'

/**
 * Bấm vào children (một nút) để xem ảnh cỡ đầy đủ ngay trên trang. Đóng bằng nút X, phím Esc hoặc bấm ra ngoài ảnh.
 * Mở ảnh thêm một bước vào lịch sử, nên nút quay lại của điện thoại chỉ đóng ảnh chứ không rời trang.
 */
export function ImageViewer({ image, children }: { image: Attachment; children: ReactElement }) {
  const navigate = useNavigate()
  const location = useLocation()
  const state = location.state as { viewingImageId?: string } | null
  const isOpen = state?.viewingImageId === image.id
  const isClosing = useRef(false)
  useEffect(() => {
    isClosing.current = false
  }, [isOpen])
  const setIsOpen = (open: boolean) => {
    if (open) {
      void navigate(location, { state: { ...state, viewingImageId: image.id } })
    } else if (!isClosing.current) {
      // Lùi lịch sử không xong ngay: đóng hai lần liền sẽ lùi luôn khỏi trang.
      isClosing.current = true
      void navigate(-1)
    }
  }
  const [isLoading, setIsLoading] = useState(true)

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogPortal>
        <DialogOverlay className="bg-black/80" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className="fixed inset-0 z-50 flex flex-col text-white outline-none"
        >
          <header className="flex shrink-0 items-center gap-3 py-2 pr-2 pl-4">
            <DialogTitle className="min-w-0 flex-1 truncate text-base">{image.fileName}</DialogTitle>
            <DialogClose
              aria-label="Đóng"
              className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-lg outline-white hover:bg-white/15 focus-visible:outline-3"
            >
              <XIcon />
            </DialogClose>
          </header>
          <div
            className="relative flex min-h-0 flex-1 items-center justify-center p-3 pt-0 tablet:p-8 tablet:pt-0"
            onClick={(event) => event.target === event.currentTarget && setIsOpen(false)}
          >
            {isLoading && <Spinner className="pointer-events-none absolute size-8" aria-label="Đang tải ảnh" />}
            <img
              src={image.url}
              alt={image.fileName}
              onLoad={() => setIsLoading(false)}
              onError={() => setIsLoading(false)}
              className="max-h-full max-w-full object-contain"
            />
          </div>
        </DialogPrimitive.Content>
      </DialogPortal>
    </Dialog>
  )
}

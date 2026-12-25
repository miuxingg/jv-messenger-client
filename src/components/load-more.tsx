import { useEffect, useRef } from 'react'

import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'

type LoadMoreProps = { isLoading: boolean; isError: boolean; onLoad: () => void }

/** Đặt ở đầu mút của danh sách (cuối danh sách, hoặc đầu khung chat): tự tải tiếp khi cuộn tới. */
export function LoadMore({ isLoading, isError, onLoad }: LoadMoreProps) {
  const ref = useRef<HTMLDivElement>(null)
  const onLoadRef = useRef(onLoad)
  useEffect(() => {
    onLoadRef.current = onLoad
  })

  // Lỗi thì dừng và chờ bấm Thử lại, nếu không sẽ gọi API liên tục.
  const paused = isLoading || isError
  useEffect(() => {
    if (paused || !ref.current) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) onLoadRef.current()
    })
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [paused])

  return (
    <div ref={ref} className="flex h-14 items-center justify-center">
      {isError ? (
        <Button variant="link" className="h-11" onClick={onLoad}>
          Không tải thêm được. Thử lại
        </Button>
      ) : (
        <Spinner className="size-5 text-muted-foreground" />
      )}
    </div>
  )
}

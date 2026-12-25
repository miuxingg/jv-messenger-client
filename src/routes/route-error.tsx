import { ErrorState } from '@/components/error-state'

/** Lỗi khi render hoặc khi tải chunk của một trang (thường do vừa deploy bản mới). */
export function RouteError() {
  return (
    <div className="flex min-h-svh items-center justify-center">
      <ErrorState message="Trang gặp lỗi. Hãy tải lại để tiếp tục." onRetry={() => window.location.reload()} />
    </div>
  )
}

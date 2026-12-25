import { QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { RouterProvider } from 'react-router/dom'

import { Toaster } from '@/components/ui/sonner'
import { queryClient } from '@/lib/query-client'
import { router } from '@/routes/router'

/** Dòng "Mất kết nối" đang hiện thì thông báo nằm bên dưới nó. Biến này được đặt trong index.css. */
const below = (px: number) => `calc(${px}px + var(--offline-banner-height, 0px))`

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
      {/* Ở trên cùng để không che ô soạn tin và nút Gửi. Trên điện thoại thì nằm dưới thanh tiêu đề có nút quay lại. */}
      <Toaster theme="light" position="top-center" offset={{ top: below(8) }} mobileOffset={{ top: below(76) }} />
      {/* Chỉ có khi dev. Ẩn ở khổ điện thoại vì góc nào cũng che mất nút của ứng dụng. */}
      <div className="fixed bottom-2 left-60 hidden tablet:block">
        <ReactQueryDevtools buttonPosition="relative" />
      </div>
    </QueryClientProvider>
  )
}

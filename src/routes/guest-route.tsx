import { Navigate, Outlet, useLocation, type Location } from 'react-router'

import { paths } from '@/config/paths'
import { useSessionId } from '@/lib/session'

/** Màn hình chỉ dành cho người chưa đăng nhập. Đã có phiên thì chuyển vào trong. */
export function GuestRoute() {
  const sessionId = useSessionId()
  const location = useLocation()

  if (sessionId) {
    const { from } = (location.state ?? {}) as { from?: Location }
    return <Navigate to={from ?? paths.home} replace />
  }
  return <Outlet />
}

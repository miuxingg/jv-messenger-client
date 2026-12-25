import { Navigate, Outlet, useLocation } from 'react-router'

import { ErrorState } from '@/components/error-state'
import { FullPageSpinner } from '@/components/full-page-spinner'
import { paths } from '@/config/paths'
import { useCurrentUser } from '@/features/users/queries'
import { session, useSessionId } from '@/lib/session'

/** Chặn người chưa đăng nhập và nhớ trang họ định vào để quay lại sau khi đăng nhập. */
export function PrivateRoute() {
  const sessionId = useSessionId()
  const location = useLocation()

  if (!sessionId) {
    // Tự đăng xuất thì không nhớ trang cũ, vì người đăng nhập tiếp theo có thể là người khác.
    return <Navigate to={paths.login} replace state={session.isLoggedOut() ? undefined : { from: location }} />
  }
  return <SessionGate />
}

/** Xác nhận phiên còn dùng được trước khi hiện màn hình. Phiên hết hạn sẽ bị xoá ở lib/axios. */
function SessionGate() {
  const { data, error, refetch } = useCurrentUser()

  if (data) return <Outlet />
  if (error) {
    return (
      <div className="flex min-h-svh items-center justify-center">
        <ErrorState message={error.message} onRetry={() => void refetch()} />
      </div>
    )
  }
  return <FullPageSpinner />
}

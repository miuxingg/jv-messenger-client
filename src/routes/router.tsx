import type { ComponentType } from 'react'
import { createBrowserRouter } from 'react-router'

import { FullPageSpinner } from '@/components/full-page-spinner'
import { paths } from '@/config/paths'
import { AuthLayout } from '@/layouts/auth-layout'
import { MainLayout } from '@/layouts/main-layout'

import { GuestRoute } from './guest-route'
import { PrivateRoute } from './private-route'
import { RouteError } from './route-error'

/** Mỗi trang là một chunk riêng, chỉ tải khi được mở. */
const page = (load: () => Promise<{ default: ComponentType }>) => async () => ({
  Component: (await load()).default,
})

export const router = createBrowserRouter([
  {
    ErrorBoundary: RouteError,
    HydrateFallback: FullPageSpinner,
    children: [
      // Public, chỉ dành cho khách
      {
        Component: GuestRoute,
        children: [
          {
            Component: AuthLayout,
            children: [
              { path: paths.login, lazy: page(() => import('@/pages/login-page')) },
              { path: paths.register, lazy: page(() => import('@/pages/register-page')) },
            ],
          },
        ],
      },

      // Private, cần đăng nhập
      {
        Component: PrivateRoute,
        children: [
          {
            Component: MainLayout,
            children: [
              { path: paths.home, lazy: page(() => import('@/pages/home-page')) },
              { path: paths.conversation(), lazy: page(() => import('@/pages/conversation-page')) },
              { path: paths.searchMessages(), lazy: page(() => import('@/pages/search-messages-page')) },
              { path: paths.groupInfo(), lazy: page(() => import('@/pages/group-info-page')) },
              { path: paths.newGroup, lazy: page(() => import('@/pages/new-group-page')) },
              { path: paths.users, lazy: page(() => import('@/pages/users-page')) },
              { path: paths.directMessage(), lazy: page(() => import('@/pages/direct-message-page')) },
              { path: paths.profile, lazy: page(() => import('@/pages/profile-page')) },
            ],
          },
        ],
      },

      // Public, ai cũng xem được: khai báo ngay tại đây, ngoài hai guard ở trên
      { path: '*', lazy: page(() => import('@/pages/not-found-page')) },
    ],
  },
])

import { Link, useLocation } from 'react-router'

import { paths } from '@/config/paths'
import { LoginForm } from '@/features/auth/components/login-form'

export default function LoginPage() {
  // Giữ lại trang định vào khi chuyển qua lại giữa đăng nhập và đăng ký.
  const { state } = useLocation()

  return (
    <>
      <h1 className="mb-1 font-heading text-[38px] leading-[1.15] font-extrabold tracking-[-0.02em]">Đăng nhập</h1>
      <LoginForm />
      <p className="flex flex-wrap items-center gap-x-1.5">
        Chưa có tài khoản?
        <Link
          to={paths.register}
          state={state}
          className="inline-flex min-h-11 items-center font-semibold text-link underline underline-offset-4"
        >
          Đăng ký
        </Link>
      </p>
    </>
  )
}

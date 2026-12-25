import { Link, useLocation } from 'react-router'

import { paths } from '@/config/paths'
import { RegisterForm } from '@/features/auth/components/register-form'

export default function RegisterPage() {
  // Giữ lại trang định vào khi chuyển qua lại giữa đăng nhập và đăng ký.
  const { state } = useLocation()

  return (
    <>
      <h1 className="mb-1 font-heading text-[38px] leading-[1.15] font-extrabold tracking-[-0.02em]">Đăng ký</h1>
      <RegisterForm />
      <p className="flex flex-wrap items-center gap-x-1.5">
        Đã có tài khoản?
        <Link
          to={paths.login}
          state={state}
          className="inline-flex min-h-11 items-center font-semibold text-link underline underline-offset-4"
        >
          Đăng nhập
        </Link>
      </p>
    </>
  )
}

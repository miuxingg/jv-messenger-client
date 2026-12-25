import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'

import { FormInput } from '@/components/form-input'
import { Button } from '@/components/ui/button'
import { FieldError, FieldGroup } from '@/components/ui/field'
import { Spinner } from '@/components/ui/spinner'
import { applyApiError } from '@/lib/form'

import { useLogin } from '../mutations'
import { loginSchema, type LoginInput } from '../schemas'

export function LoginForm() {
  const login = useLogin()
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: '', password: '' },
  })

  const onSubmit = handleSubmit((values) =>
    login.mutate(values, {
      onError: (error) => applyApiError(error, ['username', 'password'], setError),
    }),
  )

  return (
    <form onSubmit={onSubmit} noValidate>
      <FieldGroup>
        <FormInput
          id="username"
          label="Tên đăng nhập"
          autoComplete="username"
          error={errors.username}
          {...register('username')}
        />
        <FormInput
          id="password"
          label="Mật khẩu"
          type="password"
          autoComplete="current-password"
          error={errors.password}
          {...register('password')}
        />
        <FieldError errors={[errors.root]} />
        <Button type="submit" size="cta" disabled={login.isPending}>
          {login.isPending && <Spinner />}
          Đăng nhập
        </Button>
      </FieldGroup>
    </form>
  )
}

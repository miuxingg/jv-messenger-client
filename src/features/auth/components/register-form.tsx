import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, useWatch } from 'react-hook-form'

import { FormInput } from '@/components/form-input'
import { Button } from '@/components/ui/button'
import { FieldError, FieldGroup } from '@/components/ui/field'
import { Spinner } from '@/components/ui/spinner'
import { AVATAR_COLORS } from '@/features/users/avatar-colors'
import { AvatarColorPicker } from '@/features/users/components/avatar-color-picker'
import { applyApiError } from '@/lib/form'

import { useRegister } from '../mutations'
import { PASSWORD_HINT, registerSchema, type RegisterInput } from '../schemas'

export function RegisterForm() {
  const registerAccount = useRegister()
  const {
    control,
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', username: '', password: '', avatar: AVATAR_COLORS[0].value },
  })
  const name = useWatch({ control, name: 'name' })

  const onSubmit = handleSubmit((values) =>
    registerAccount.mutate(values, {
      onError: (error) => applyApiError(error, ['name', 'username', 'password'], setError),
    }),
  )

  return (
    <form onSubmit={onSubmit} noValidate>
      <FieldGroup>
        <AvatarColorPicker displayName={name} {...register('avatar')} />
        <FormInput
          id="name"
          label="Tên hiển thị"
          autoComplete="name"
          error={errors.name}
          {...register('name')}
        />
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
          autoComplete="new-password"
          hint={PASSWORD_HINT}
          error={errors.password}
          {...register('password')}
        />
        <FieldError errors={[errors.root]} />
        <Button type="submit" size="cta" disabled={registerAccount.isPending}>
          {registerAccount.isPending && <Spinner />}
          Tạo tài khoản
        </Button>
      </FieldGroup>
    </form>
  )
}

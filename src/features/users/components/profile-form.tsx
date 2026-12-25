import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, useWatch } from 'react-hook-form'
import { toast } from 'sonner'

import { FormInput } from '@/components/form-input'
import { Button } from '@/components/ui/button'
import { FieldError, FieldGroup } from '@/components/ui/field'
import { Spinner } from '@/components/ui/spinner'
import { applyApiError } from '@/lib/form'

import { useUpdateMe } from '../mutations'
import { profileSchema, type ProfileInput } from '../schemas'
import type { User } from '../types'
import { AvatarColorPicker } from './avatar-color-picker'

const toFormValues = ({ name, avatar }: User): ProfileInput => ({ name, avatar: avatar ?? '' })

export function ProfileForm({ user }: { user: User }) {
  const updateMe = useUpdateMe()
  const {
    control,
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isDirty, dirtyFields },
  } = useForm<ProfileInput>({
    resolver: zodResolver(profileSchema),
    defaultValues: toFormValues(user),
  })
  const name = useWatch({ control, name: 'name' })

  const onSubmit = handleSubmit((values) =>
    updateMe.mutate(
      // Chỉ gửi ô đã sửa: avatar rỗng (chưa chọn) sẽ bị backend từ chối.
      {
        name: dirtyFields.name ? values.name : undefined,
        avatar: dirtyFields.avatar ? values.avatar : undefined,
      },
      {
        onSuccess: (updated) => {
          reset(toFormValues(updated))
          toast.success('Đã cập nhật thông tin.')
        },
        onError: (error) => applyApiError(error, ['name', 'avatar'], setError),
      },
    ),
  )

  return (
    <form onSubmit={onSubmit} noValidate className="max-w-100">
      <FieldGroup>
        <AvatarColorPicker displayName={name} {...register('avatar')} />
        <FormInput
          id="name"
          label="Tên hiển thị"
          autoComplete="name"
          error={errors.name}
          {...register('name')}
        />
        <FieldError errors={[errors.avatar, errors.root]} />
        <Button type="submit" size="cta" disabled={!isDirty || updateMe.isPending}>
          {updateMe.isPending && <Spinner />}
          Lưu thay đổi
        </Button>
      </FieldGroup>
    </form>
  )
}

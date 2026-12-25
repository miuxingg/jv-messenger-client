import type { FieldValues, Path, UseFormSetError } from 'react-hook-form'

import { ApiError } from '@/lib/api-error'

/** Gắn lỗi từng field của backend vào form; các lỗi còn lại nằm ở errors.root. */
export function applyApiError<T extends FieldValues>(
  error: Error,
  fields: Path<T>[],
  setError: UseFormSetError<T>,
) {
  const violations = error instanceof ApiError ? error.fieldErrors : []
  const known = violations.filter((v) => fields.includes(v.field as Path<T>))

  known.forEach((v) => setError(v.field as Path<T>, { message: v.message }))
  if (known.length === 0) setError('root', { message: error.message })
}

import { useState, type ComponentProps } from 'react'

import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

type FormInputProps = ComponentProps<typeof Input> & {
  id: string
  label: string
  /** Hướng dẫn dưới ô nhập, nhường chỗ cho lỗi khi có lỗi. */
  hint?: string
  error?: { message?: string }
}

/** Label + input + lỗi, dùng cùng register() của react-hook-form. Ô mật khẩu có nút Hiện/Ẩn. */
export function FormInput({ id, label, hint, error, type, className, ...props }: FormInputProps) {
  const [revealed, setRevealed] = useState(false)
  const errorId = `${id}-error`
  const hintId = `${id}-hint`
  const isPassword = type === 'password'

  return (
    <Field data-invalid={!!error} className="gap-1.5">
      <FieldLabel htmlFor={id} className="text-[15px]">
        {label}
      </FieldLabel>
      <div className="relative">
        <Input
          id={id}
          type={isPassword && revealed ? 'text' : type}
          aria-invalid={!!error}
          aria-describedby={error ? errorId : hint ? hintId : undefined}
          className={cn(
            'h-13 rounded-[14px] border-[1.5px] bg-white px-4 text-base focus-visible:ring-primary-soft md:text-base',
            isPassword && 'pr-18',
            className,
          )}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            aria-label={revealed ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
            onClick={() => setRevealed(!revealed)}
            className="absolute top-1 right-1 h-11 min-w-15 cursor-pointer rounded-lg px-3 text-[15px] font-semibold text-link outline-ring focus-visible:outline-3"
          >
            {revealed ? 'Ẩn' : 'Hiện'}
          </button>
        )}
      </div>
      {hint && !error && <FieldDescription id={hintId}>{hint}</FieldDescription>}
      <FieldError id={errorId} errors={[error]} />
    </Field>
  )
}

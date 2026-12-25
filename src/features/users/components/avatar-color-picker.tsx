import type { ComponentProps } from 'react'

import { AVATAR_COLORS, getInitial } from '../avatar-colors'

/** Nhóm radio chọn màu. Truyền kết quả của register() vào thẳng component. */
export function AvatarColorPicker({ displayName, ...inputProps }: ComponentProps<'input'> & { displayName: string }) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 text-[15px] font-medium">Chọn màu ảnh đại diện</legend>
      <div className="grid grid-cols-6 gap-2.5">
        {AVATAR_COLORS.map(({ label, value }) => (
          <label
            key={value}
            style={{ backgroundColor: value }}
            className="relative flex aspect-square cursor-pointer items-center justify-center rounded-full text-xl font-semibold outline-offset-4 outline-ring transition-transform hover:-translate-y-0.5 has-checked:shadow-[0_0_0_3px_var(--background),0_0_0_6px_var(--foreground)] has-focus-visible:outline-3 motion-reduce:transform-none motion-reduce:transition-none"
          >
            <input type="radio" value={value} aria-label={label} className="sr-only" {...inputProps} />
            <span aria-hidden="true">{getInitial(displayName)}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

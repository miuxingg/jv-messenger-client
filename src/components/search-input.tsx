import type { KeyboardEventHandler } from 'react'

import { Input } from '@/components/ui/input'

type SearchInputProps = {
  label: string
  value: string
  onValueChange: (value: string) => void
  maxLength?: number
  autoFocus?: boolean
  onKeyDown?: KeyboardEventHandler<HTMLInputElement>
}

export function SearchInput({ label, onValueChange, ...props }: SearchInputProps) {
  return (
    <Input
      type="search"
      placeholder={label}
      aria-label={label}
      onChange={(event) => onValueChange(event.target.value)}
      className="h-13 rounded-[14px] border-[1.5px] bg-white px-4 text-base focus-visible:ring-primary-soft md:text-base"
      {...props}
    />
  )
}

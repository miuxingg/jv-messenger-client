import { SmileIcon } from 'lucide-react'

import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { cn } from '@/lib/utils'

import { emojiGroups } from '../emojis'

type EmojiPickerProps = {
  disabled?: boolean
  className?: string
  onPick: (emoji: string) => void
  /** Bảng vừa đóng: nơi gọi tự đưa con trỏ về ô nhập. */
  onClose: () => void
}

/** Bảng vẫn mở sau khi chọn, để chọn được nhiều emoji liền nhau. */
export function EmojiPicker({ disabled, className, onPick, onClose }: EmojiPickerProps) {
  return (
    <Popover>
      <PopoverTrigger
        type="button"
        aria-label="Chọn emoji"
        title="Chọn emoji"
        disabled={disabled}
        className={cn(
          'flex size-11 cursor-pointer items-center justify-center rounded-xl text-link outline-ring hover:bg-muted focus-visible:outline-3 disabled:pointer-events-none disabled:opacity-50 data-open:bg-muted',
          className,
        )}
      >
        <SmileIcon className="size-6" strokeWidth={1.9} />
      </PopoverTrigger>
      <PopoverContent
        side="top"
        align="end"
        sideOffset={10}
        collisionPadding={12}
        aria-label="Emoji"
        className="max-h-[min(20rem,var(--radix-popover-content-available-height))] w-84 max-w-[calc(100vw-1.5rem)] overflow-y-auto overscroll-contain rounded-2xl p-3"
        onCloseAutoFocus={(event) => {
          event.preventDefault()
          onClose()
        }}
      >
        {emojiGroups.map(({ label, emojis }) => (
          <section key={label} aria-label={label}>
            <h3 className="px-1 pb-1 text-[13px] font-semibold text-muted-foreground">{label}</h3>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(2.5rem,1fr))]">
              {emojis.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => onPick(emoji)}
                  className="flex h-10 cursor-pointer items-center justify-center rounded-lg text-2xl -outline-offset-2 outline-ring hover:bg-muted focus-visible:outline-3"
                >
                  {emoji}
                </button>
              ))}
            </div>
          </section>
        ))}
      </PopoverContent>
    </Popover>
  )
}

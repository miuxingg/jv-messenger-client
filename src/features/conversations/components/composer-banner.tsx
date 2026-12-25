import { XIcon } from 'lucide-react'

import { getBody } from '../display'
import type { Message } from '../types'

/** Dòng phía trên ô soạn tin, cho biết đang trả lời hay đang sửa tin nào. */
export function ComposerBanner({ title, message, onCancel }: { title: string; message: Message; onCancel?: () => void }) {
  return (
    <div className="flex items-center gap-2 rounded-lg border-l-3 border-primary bg-muted pl-3">
      <p className="min-w-0 flex-1 py-1.5 text-sm">
        <span className="block truncate font-semibold">{title}</span>
        <span className="block truncate text-muted-foreground">{getBody(message)}</span>
      </p>
      <button
        type="button"
        aria-label="Huỷ"
        onClick={onCancel}
        className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-lg -outline-offset-3 outline-ring focus-visible:outline-3"
      >
        <XIcon className="size-4.5" strokeWidth={2.4} />
      </button>
    </div>
  )
}

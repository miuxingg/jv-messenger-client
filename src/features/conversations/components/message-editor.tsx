import { CheckIcon } from 'lucide-react'
import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { Textarea } from '@/components/ui/textarea'

import { useEditMessage } from '../mutations'
import type { Message } from '../types'
import { ComposerBanner } from './composer-banner'

/** Thay chỗ ô soạn tin trong lúc sửa một tin đã gửi. */
export function MessageEditor({ message, onClose }: { message: Message; onClose: () => void }) {
  const [draft, setDraft] = useState(message.content ?? '')
  const edit = useEditMessage()
  const content = draft.trim()

  const submit = () => {
    if (!content || edit.isPending) return
    if (content === message.content) return onClose()
    edit.mutate({ message, content }, { onSuccess: onClose })
  }

  return (
    <form
      className="flex shrink-0 flex-col gap-2.5 bg-background px-3 pt-2.5 pb-3.5 tablet:px-6 tablet:pt-3 tablet:pb-4 desktop:px-10 desktop:pt-3.5 desktop:pb-5"
      onSubmit={(event) => {
        event.preventDefault()
        submit()
      }}
    >
      <ComposerBanner title="Sửa tin nhắn" message={message} onCancel={onClose} />
      <div className="flex items-end gap-2.5">
        <Textarea
          autoFocus
          rows={1}
          aria-label="Nội dung mới"
          maxLength={5000}
          value={draft}
          readOnly={edit.isPending}
          onFocus={(event) => event.target.setSelectionRange(draft.length, draft.length)}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing) return
            if (event.key === 'Escape') onClose()
            if (event.key !== 'Enter' || event.shiftKey) return
            event.preventDefault()
            submit()
          }}
          className="max-h-30 min-h-13 min-w-0 flex-1 resize-none rounded-2xl border-[1.5px] bg-white px-3.5 py-3 text-base leading-6.25 focus-visible:ring-primary-soft md:text-base"
        />
        <Button type="submit" size="cta" aria-label="Lưu" disabled={!content || edit.isPending} className="h-13 w-14 px-0">
          {edit.isPending ? <Spinner className="size-6" /> : <CheckIcon className="size-6" strokeWidth={2.4} />}
        </Button>
      </div>
    </form>
  )
}

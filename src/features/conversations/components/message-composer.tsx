import { ArrowUpIcon, ImageIcon, ImageUpIcon, PaperclipIcon, XIcon, type LucideIcon } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { flushSync } from 'react-dom'

import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { Textarea } from '@/components/ui/textarea'
import { useFileDrop } from '@/features/attachments/use-file-drop'
import { releasePreviews, useStagedFiles, type StagedFile } from '@/features/attachments/use-staged-files'
import { formatFileSize } from '@/lib/format'
import { session } from '@/lib/session'
import { randomUuid } from '@/lib/uuid'

import { clearDraft, getDraftKey, moveDraft, restoreDraft, updateDraft, useDraft } from '../drafts'
import { useSendMessage } from '../mutations'
import type { Message, MessageTarget } from '../types'
import { useTypingSignal } from '../typing'
import { ComposerBanner } from './composer-banner'
import { EmojiPicker } from './emoji-picker'

const MAX_LENGTH = 5000

type MessageComposerProps = {
  target: MessageTarget
  autoFocus?: boolean
  /** Ẩn mà vẫn giữ tin và tệp đang soạn. */
  hidden?: boolean
  replyTo?: Message | null
  onCancelReply?: () => void
  onSent: (message: Message) => void
}

export function MessageComposer({ target, autoFocus, hidden = false, replyTo, onCancelReply, onSent }: MessageComposerProps) {
  const draftKey = getDraftKey(target)
  const { text, files, failed } = useDraft(draftKey)
  const setText = (value: string) => updateDraft(draftKey, () => ({ text: value }))
  const staged = useStagedFiles(files, (change) => updateDraft(draftKey, (draft) => ({ files: change(draft.files) })))
  const send = useSendMessage(target)
  const signalTyping = useTypingSignal('conversationId' in target ? target.conversationId : undefined)
  const isDragging = useFileDrop({ disabled: hidden, onDrop: staged.add })
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const isMounted = useRef(false)
  useEffect(() => {
    isMounted.current = true
    return () => {
      isMounted.current = false
    }
  }, [])

  const content = text.trim()
  const attachmentIds = files.flatMap((file) => file.attachmentId ?? [])
  const allUploaded = attachmentIds.length === files.length
  const canSend = (!!content || attachmentIds.length > 0) && allUploaded

  const submit = async () => {
    if (!canSend) return

    const payload = JSON.stringify([content, attachmentIds, replyTo?.id])
    const clientMessageId = failed?.payload === payload ? failed.id : randomUuid()
    const sessionId = session.get()?.id

    // Dọn ô soạn ngay để gõ tiếp được tin sau; gửi lỗi thì trả nội dung về chỗ cũ.
    clearDraft(draftKey)
    signalTyping(false)
    try {
      const message = await send.mutateAsync({ clientMessageId, content, attachmentIds, replyToId: replyTo?.id })
      releasePreviews(files)
      if ('recipientId' in target) moveDraft(draftKey, message.conversationId)
      if (isMounted.current) onSent(message)
    } catch {
      // Lỗi đã được báo trong query-client. Đã đổi phiên thì không để lại tin cho người dùng sau.
      if (session.get()?.id !== sessionId) return
      restoreDraft(draftKey, { text, files, replyTo: replyTo ?? null, failed: { id: clientMessageId, payload } })
    }
  }

  /** Chèn vào đúng chỗ con trỏ, hoặc thay phần chữ đang bôi đen. */
  const insertEmoji = (emoji: string) => {
    const input = inputRef.current
    if (!input) return
    const { selectionStart, selectionEnd } = input
    const next = text.slice(0, selectionStart) + emoji + text.slice(selectionEnd)
    if (next.length > MAX_LENGTH) return
    // Đổi value làm con trỏ nhảy về cuối, nên phải đặt lại sau khi React đã cập nhật ô nhập.
    flushSync(() => setText(next))
    signalTyping(true)
    const caret = selectionStart + emoji.length
    input.setSelectionRange(caret, caret)
  }

  return (
    <form
      hidden={hidden}
      className="flex shrink-0 flex-col gap-2.5 bg-background px-3 pt-2.5 pb-3.5 tablet:px-6 tablet:pt-3 tablet:pb-4 desktop:px-10 desktop:pt-3.5 desktop:pb-5"
      onSubmit={(event) => {
        event.preventDefault()
        void submit()
      }}
    >
      {isDragging && (
        <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 border-3 border-dashed border-link bg-secondary p-6 text-center text-link">
          <ImageUpIcon className="size-12" strokeWidth={1.6} />
          <p className="font-heading text-xl font-semibold">Thả ảnh hoặc tệp để đính kèm</p>
        </div>
      )}
      {replyTo && (
        <ComposerBanner title={`Trả lời ${replyTo.sender.name}`} message={replyTo} onCancel={onCancelReply} />
      )}
      {files.length > 0 && (
        <ul aria-label="Chờ gửi" className="flex max-h-40 flex-wrap gap-2.5 overflow-y-auto">
          {files.map((file) => (
            <StagedItem key={file.key} file={file} onRemove={() => staged.remove(file.key)} />
          ))}
        </ul>
      )}
      <div className="flex items-end gap-1">
        <FilePicker icon={ImageIcon} label="Gửi ảnh" accept="image/*" onPick={staged.add} />
        <FilePicker icon={PaperclipIcon} label="Đính kèm tệp" onPick={staged.add} />
        <div className="relative mr-1.5 ml-1 min-w-0 flex-1">
          <Textarea
            ref={inputRef}
            rows={1}
            autoFocus={autoFocus}
            aria-label="Tin nhắn"
            placeholder="Nhắn gì đó…"
            maxLength={MAX_LENGTH}
            value={text}
            onChange={(event) => {
              setText(event.target.value)
              signalTyping(!!event.target.value.trim())
            }}
            onKeyDown={(event) => {
              // isComposing: Enter đang dùng để chốt chữ của bộ gõ, chưa phải để gửi.
              if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return
              event.preventDefault()
              void submit()
            }}
            className="max-h-30 min-h-13 resize-none rounded-2xl border-[1.5px] bg-white py-3 pr-13 pl-3.5 text-base leading-6.25 focus-visible:ring-primary-soft md:text-base"
          />
          <EmojiPicker
            onPick={insertEmoji}
            onClose={() => inputRef.current?.focus()}
            className="absolute right-1 bottom-1"
          />
        </div>
        <Button type="submit" size="cta" aria-label="Gửi" disabled={!canSend} className="h-13 w-14 px-0">
          {send.isPending && !canSend ? <Spinner className="size-6" /> : <ArrowUpIcon className="size-6" strokeWidth={2.4} />}
        </Button>
      </div>
    </form>
  )
}

type FilePickerProps = {
  icon: LucideIcon
  label: string
  accept?: string
  onPick: (files: File[]) => void
}

function FilePicker({ icon: Icon, label, accept, onPick }: FilePickerProps) {
  return (
    <label
      title={label}
      className="relative flex h-13 w-11 shrink-0 cursor-pointer items-center justify-center rounded-sm text-link outline-offset-2 outline-ring has-focus-visible:outline-3 hover:bg-muted"
    >
      <input
        type="file"
        multiple
        accept={accept}
        aria-label={label}
        className="sr-only"
        onChange={(event) => {
          onPick(Array.from(event.target.files ?? []))
          event.target.value = '' // để chọn lại được đúng tệp vừa bỏ
        }}
      />
      <Icon className="size-6.5" strokeWidth={1.9} />
    </label>
  )
}

function StagedItem({ file, onRemove }: { file: StagedFile; onRemove: () => void }) {
  return (
    <li className="flex max-w-full items-center overflow-hidden rounded-2xl bg-muted">
      {file.previewUrl && <img src={file.previewUrl} alt="" className="size-16 shrink-0 object-cover" />}
      <span className="flex min-w-0 flex-col gap-px py-2.5 pl-3.5">
        <span className="max-w-42.5 truncate text-sm font-semibold">{file.name}</span>
        {file.error ? (
          <span role="alert" className="max-w-60 text-[13px] text-destructive">
            {file.error}
          </span>
        ) : (
          <span className="flex items-center gap-1.5 text-[13px] text-muted-foreground">
            {formatFileSize(file.sizeBytes)}
            {!file.attachmentId && <Spinner className="size-3" aria-label="Đang tải lên" />}
          </span>
        )}
      </span>
      <button
        type="button"
        aria-label={`Bỏ ${file.name}`}
        onClick={onRemove}
        className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-2xl -outline-offset-3 outline-ring focus-visible:outline-3"
      >
        <XIcon className="size-4.5" strokeWidth={2.4} />
      </button>
    </li>
  )
}

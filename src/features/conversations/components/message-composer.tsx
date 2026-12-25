import { ArrowUpIcon, ImageIcon, PaperclipIcon, XIcon, type LucideIcon } from 'lucide-react'
import { useRef, useState } from 'react'

import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { Textarea } from '@/components/ui/textarea'
import { useStagedFiles, type StagedFile } from '@/features/attachments/use-staged-files'
import { formatFileSize } from '@/lib/format'
import { randomUuid } from '@/lib/uuid'

import { useSendMessage } from '../mutations'
import type { Message, MessageTarget } from '../types'
import { ComposerBanner } from './composer-banner'

type MessageComposerProps = {
  target: MessageTarget
  autoFocus?: boolean
  replyTo?: Message | null
  onCancelReply?: () => void
  onSent: (message: Message) => void
}

export function MessageComposer({ target, autoFocus, replyTo, onCancelReply, onSent }: MessageComposerProps) {
  const [draft, setDraft] = useState('')
  const staged = useStagedFiles()
  const send = useSendMessage(target)
  // Giữ nguyên id khi gửi lại đúng nội dung cũ, để mạng chập chờn không tạo ra hai tin.
  const attempt = useRef({ id: '', payload: '' })

  const content = draft.trim()
  const attachmentIds = staged.files.flatMap((file) => file.attachmentId ?? [])
  const allUploaded = attachmentIds.length === staged.files.length
  const canSend = (!!content || attachmentIds.length > 0) && allUploaded && !send.isPending

  const submit = () => {
    if (!canSend) return

    const payload = JSON.stringify([content, attachmentIds, replyTo?.id])
    if (attempt.current.payload !== payload) attempt.current = { id: randomUuid(), payload }

    send.mutate(
      { clientMessageId: attempt.current.id, content, attachmentIds, replyToId: replyTo?.id },
      {
        onSuccess: (message) => {
          attempt.current = { id: '', payload: '' }
          setDraft('')
          staged.clear()
          onSent(message)
        },
      },
    )
  }

  return (
    <form
      className="flex shrink-0 flex-col gap-2.5 bg-background px-3 pt-2.5 pb-3.5 tablet:px-6 tablet:pt-3 tablet:pb-4 desktop:px-10 desktop:pt-3.5 desktop:pb-5"
      onSubmit={(event) => {
        event.preventDefault()
        submit()
      }}
    >
      {replyTo && (
        <ComposerBanner title={`Trả lời ${replyTo.sender.name}`} message={replyTo} onCancel={onCancelReply} />
      )}
      {staged.files.length > 0 && (
        <ul aria-label="Chờ gửi" className="flex max-h-40 flex-wrap gap-2.5 overflow-y-auto">
          {staged.files.map((file) => (
            <StagedItem
              key={file.key}
              file={file}
              disabled={send.isPending}
              onRemove={() => staged.remove(file.key)}
            />
          ))}
        </ul>
      )}
      <div className="flex items-end gap-1">
        <FilePicker icon={ImageIcon} label="Gửi ảnh" accept="image/*" disabled={send.isPending} onPick={staged.add} />
        <FilePicker icon={PaperclipIcon} label="Đính kèm tệp" disabled={send.isPending} onPick={staged.add} />
        <Textarea
          rows={1}
          autoFocus={autoFocus}
          aria-label="Tin nhắn"
          placeholder="Nhắn gì đó…"
          maxLength={5000}
          value={draft}
          readOnly={send.isPending}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            // isComposing: Enter đang dùng để chốt chữ của bộ gõ, chưa phải để gửi.
            if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return
            event.preventDefault()
            submit()
          }}
          className="mr-1.5 ml-1 max-h-30 min-h-13 min-w-0 flex-1 resize-none rounded-2xl border-[1.5px] bg-white px-3.5 py-3 text-base leading-6.25 focus-visible:ring-primary-soft md:text-base"
        />
        <Button type="submit" size="cta" aria-label="Gửi" disabled={!canSend} className="h-13 w-14 px-0">
          {send.isPending ? <Spinner className="size-6" /> : <ArrowUpIcon className="size-6" strokeWidth={2.4} />}
        </Button>
      </div>
    </form>
  )
}

type FilePickerProps = {
  icon: LucideIcon
  label: string
  accept?: string
  disabled: boolean
  onPick: (files: File[]) => void
}

function FilePicker({ icon: Icon, label, accept, disabled, onPick }: FilePickerProps) {
  return (
    <label
      title={label}
      className="relative flex h-13 w-11 shrink-0 cursor-pointer items-center justify-center rounded-sm text-link outline-offset-2 outline-ring has-focus-visible:outline-3 hover:bg-muted has-disabled:pointer-events-none has-disabled:opacity-50"
    >
      <input
        type="file"
        multiple
        accept={accept}
        disabled={disabled}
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

function StagedItem({ file, disabled, onRemove }: { file: StagedFile; disabled: boolean; onRemove: () => void }) {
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
        disabled={disabled}
        onClick={onRemove}
        className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-2xl -outline-offset-3 outline-ring focus-visible:outline-3 disabled:opacity-50"
      >
        <XIcon className="size-4.5" strokeWidth={2.4} />
      </button>
    </li>
  )
}

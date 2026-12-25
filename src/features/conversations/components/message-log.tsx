import { FileTextIcon } from 'lucide-react'
import { Fragment, type ReactNode, type Ref } from 'react'

import { UserAvatar } from '@/components/user-avatar'
import { ImageViewer } from '@/features/attachments/components/image-viewer'
import type { Attachment } from '@/features/attachments/types'
import { useAttachment } from '@/features/attachments/use-attachment'
import { formatDay, formatFileSize, formatTime, isSameDay } from '@/lib/format'
import { cn } from '@/lib/utils'

import { getBody, getSystemText } from '../display'
import type { Member, Message } from '../types'
import { MessageActions, type MessageHandlers } from './message-actions'
import { ReadReceipts } from './read-receipts'

/** Một bong bóng. Tin có cả chữ và tệp được tách thành nhiều bong bóng liền nhau. */
type Bubble = { key: string; message: Message; attachment?: Attachment }

function toBubbles(message: Message): Bubble[] {
  const bubbles: Bubble[] = message.attachments.map((attachment) => ({ key: attachment.id, message, attachment }))
  if (message.content || bubbles.length === 0) bubbles.push({ key: message.id, message })
  return bubbles
}

/** Hai bong bóng liền nhau thuộc cùng một cụm: cùng người gửi, cùng ngày, không phải tin hệ thống. */
function isSameGroup(a: Bubble | undefined, b: Bubble | undefined) {
  return (
    !!a &&
    !!b &&
    a.message.type === 'TEXT' &&
    b.message.type === 'TEXT' &&
    a.message.sender.id === b.message.sender.id &&
    isSameDay(new Date(a.message.createdAt), new Date(b.message.createdAt))
  )
}

/** Xếp mỗi người vào tin mới nhất họ đã xem. Ai xem tới một tin cũ chưa tải thì chưa có mặt. */
function groupReaders(readers: Member[], messages: Message[]) {
  const readersByMessageId = new Map<string, Member[]>()
  for (const reader of readers) {
    const message = messages.findLast(({ seq }) => seq <= reader.lastReadSeq)
    if (message) readersByMessageId.set(message.id, [...(readersByMessageId.get(message.id) ?? []), reader])
  }
  return readersByMessageId
}

type MessageLogProps = {
  ref?: Ref<HTMLDivElement>
  messages: Message[]
  myId?: string
  /** Các thành viên khác, để hiện ai đã xem tới đâu. */
  readers: Member[]
  showSenderName?: boolean
  handlers: MessageHandlers
  onJump: (messageId: string) => void
  onScroll?: () => void
  /** Phần trên cùng: tự tải tin cũ khi cuộn tới. */
  children?: ReactNode
}

export function MessageLog({
  ref,
  messages,
  myId,
  readers,
  showSenderName,
  handlers,
  onJump,
  onScroll,
  children,
}: MessageLogProps) {
  const messagesById = new Map(messages.map((message) => [message.id, message]))
  const bubbles = messages.flatMap(toBubbles)
  const readersByMessageId = groupReaders(readers, messages)

  return (
    // flex-col-reverse giữ khung ở cuối khi có tin mới, và giữ nguyên vị trí khi tải thêm tin cũ.
    // Tắt overflow-anchor, nếu không trình duyệt sẽ bám theo phần tải thêm ở trên cùng và nhảy lên đầu.
    <div
      ref={ref}
      onScroll={onScroll}
      role="log"
      aria-label="Tin nhắn"
      tabIndex={0}
      className="flex min-h-0 flex-1 flex-col-reverse overflow-y-auto [overflow-anchor:none] px-3.5 py-5 -outline-offset-3 outline-ring focus-visible:outline-3 tablet:p-6 desktop:px-10 desktop:py-7"
    >
      <div className="flex flex-col">
        {children}
        {bubbles.map((bubble, index) => {
          const { message } = bubble
          const previous = bubbles[index - 1]
          const isNewDay =
            !previous || !isSameDay(new Date(previous.message.createdAt), new Date(message.createdAt))
          const system = getSystemText(message)
          const isLastBubble = bubbles[index + 1]?.message.id !== message.id
          const messageReaders = isLastBubble && readersByMessageId.get(message.id)

          return (
            <Fragment key={bubble.key}>
              {isNewDay && (
                <p className={cn('pb-2 text-center text-sm font-medium text-muted-foreground', previous && 'pt-5')}>
                  {formatDay(message.createdAt)}
                </p>
              )}
              {system ? (
                <p className="py-2 text-center text-sm text-muted-foreground">{system}</p>
              ) : (
                <BubbleRow
                  bubble={bubble}
                  mine={message.sender.id === myId}
                  first={!isSameGroup(previous, bubble)}
                  last={!isSameGroup(bubble, bubbles[index + 1])}
                  showSenderName={showSenderName}
                  quote={
                    message.replyToId && !message.deletedAt && previous?.message.id !== message.id ? (
                      <ReplyQuote
                        message={messagesById.get(message.replyToId)}
                        onClick={() => onJump(message.replyToId!)}
                      />
                    ) : null
                  }
                  actions={
                    !message.deletedAt && isLastBubble ? (
                      <MessageActions message={message} mine={message.sender.id === myId} {...handlers} />
                    ) : null
                  }
                />
              )}
              {messageReaders && <ReadReceipts readers={messageReaders} />}
            </Fragment>
          )
        })}
      </div>
    </div>
  )
}

/** Tin được trả lời. Chưa tải tới thì không có nội dung, bấm vào sẽ tải và cuộn tới. */
function ReplyQuote({ message, onClick }: { message?: Message; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="mb-1 flex max-w-full cursor-pointer flex-col rounded-lg border-l-3 border-primary bg-background px-3 py-1.5 text-left text-sm text-muted-foreground outline-ring focus-visible:outline-3"
    >
      {message ? (
        <>
          <span className="max-w-full truncate font-semibold">{message.sender.name}</span>
          <span className="max-w-full truncate">{getBody(message)}</span>
        </>
      ) : (
        'Xem tin nhắn được trả lời'
      )}
    </button>
  )
}

type BubbleRowProps = {
  bubble: Bubble
  mine: boolean
  first: boolean
  last: boolean
  showSenderName?: boolean
  quote: ReactNode
  actions: ReactNode
}

function BubbleRow({
  bubble: { message, attachment },
  mine,
  first,
  last,
  showSenderName,
  quote,
  actions,
}: BubbleRowProps) {
  const { sender } = message
  const isEdited = !!message.editedAt && !message.deletedAt
  const shape = cn(
    'rounded-[6px]',
    mine
      ? [first ? 'rounded-tl-[22px]' : 'rounded-tl-[8px]', last ? 'rounded-bl-[22px]' : 'rounded-bl-[8px]']
      : [first ? 'rounded-tr-[22px]' : 'rounded-tr-[8px]', last ? 'rounded-br-[22px]' : 'rounded-br-[8px]'],
  )
  const fill = mine ? 'bg-primary-soft' : 'bg-white'

  return (
    <div
      data-message-id={message.id}
      className={cn(
        'group/message flex items-end gap-2.5 rounded-2xl',
        mine && 'justify-end',
        first ? 'mt-2.5' : 'mt-0.75',
      )}
    >
      {mine && actions}
      {!mine && (
        <UserAvatar {...sender} className={cn('size-8 text-sm', last ? 'mb-6' : 'invisible h-0')} />
      )}
      <div
        className={cn('flex max-w-[80%] min-w-0 flex-col tablet:max-w-[min(70%,520px)]', mine ? 'items-end' : 'items-start')}
      >
        <span className={cn('px-0.5 pb-1 text-[13px] text-muted-foreground', !(showSenderName && first && !mine) && 'sr-only')}>
          {mine ? 'Bạn' : sender.name}
        </span>
        {quote}
        {attachment ? (
          <AttachmentBubble attachment={attachment} shape={shape} fill={fill} />
        ) : (
          <div
            className={cn(
              'px-4.5 py-2.75 leading-normal wrap-anywhere whitespace-pre-wrap',
              shape,
              fill,
              message.deletedAt && 'text-muted-foreground italic',
            )}
          >
            {message.deletedAt ? 'Tin nhắn đã bị xoá' : message.content}
          </div>
        )}
        {(last || (isEdited && actions)) && (
          <time dateTime={message.createdAt} className="h-6 px-0.5 text-[13px] leading-6 text-muted-foreground">
            {isEdited && 'Đã sửa · '}
            {formatTime(message.createdAt)}
          </time>
        )}
      </div>
      {!mine && actions}
    </div>
  )
}

function AttachmentBubble({ attachment: source, shape, fill }: { attachment: Attachment; shape: string; fill: string }) {
  const attachment = useAttachment(source)

  if (attachment.type === 'IMAGE') {
    return (
      <ImageViewer image={attachment}>
        <button
          type="button"
          className={cn('max-w-[min(100%,320px)] cursor-zoom-in outline-ring focus-visible:outline-3', shape)}
        >
          <img
            src={attachment.thumbnailUrl ?? attachment.url}
            alt={`Xem ảnh ${attachment.fileName}`}
            width={attachment.width ?? undefined}
            height={attachment.height ?? undefined}
            className={cn('block h-auto max-h-80 w-auto max-w-full', shape)}
          />
        </button>
      </ImageViewer>
    )
  }
  return (
    <a
      href={attachment.url}
      rel="noreferrer"
      className={cn('flex max-w-full items-center gap-3.5 py-3 pr-5 pl-3 outline-ring focus-visible:outline-3', shape, fill)}
    >
      <span className="flex size-12 shrink-0 items-center justify-center rounded-[14px] bg-foreground text-white">
        <FileTextIcon className="size-5.5" />
      </span>
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="font-semibold wrap-anywhere">{attachment.fileName}</span>
        <span className="text-sm">{formatFileSize(attachment.sizeBytes)}</span>
      </span>
    </a>
  )
}

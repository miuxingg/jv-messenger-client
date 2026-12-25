import { EllipsisIcon, PencilIcon, ReplyIcon, Trash2Icon } from 'lucide-react'
import { useRef } from 'react'

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

import type { Message } from '../types'

export type MessageHandlers = {
  onReply: (message: Message) => void
  onEdit: (message: Message) => void
  onDelete: (message: Message) => void
  /** Đưa con trỏ vào ô soạn hoặc ô sửa tin. */
  onFocusInput: () => void
}

type MessageActionsProps = MessageHandlers & { message: Message; mine: boolean }

/** Nút "…" cạnh bong bóng. Có chuột thì chỉ hiện khi rê vào, màn cảm ứng thì luôn hiện. */
export function MessageActions({ message, mine, onReply, onEdit, onDelete, onFocusInput }: MessageActionsProps) {
  const picked = useRef<'input' | 'dialog' | null>(null)

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Tuỳ chọn tin nhắn"
        className="flex size-8 shrink-0 cursor-pointer items-center justify-center self-center rounded-full text-muted-foreground outline-ring group-hover/message:opacity-100 hover:bg-accent focus-visible:opacity-100 focus-visible:outline-3 data-[state=open]:opacity-100 pointer-fine:opacity-0"
      >
        <EllipsisIcon className="size-5" />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align={mine ? 'end' : 'start'}
        className="min-w-36"
        // Menu giữ focus tới khi đóng hẳn, nên phải đợi tới đây mới đưa con trỏ vào ô nhập được.
        onCloseAutoFocus={(event) => {
          if (picked.current) event.preventDefault()
          if (picked.current === 'input') onFocusInput()
          picked.current = null
        }}
      >
        <DropdownMenuItem
          className="min-h-10"
          onSelect={() => {
            picked.current = 'input'
            onReply(message)
          }}
        >
          <ReplyIcon />
          Trả lời
        </DropdownMenuItem>
        {mine && message.content && (
          <DropdownMenuItem
            className="min-h-10"
            onSelect={() => {
              picked.current = 'input'
              onEdit(message)
            }}
          >
            <PencilIcon />
            Sửa
          </DropdownMenuItem>
        )}
        {mine && (
          <DropdownMenuItem
            className="min-h-10"
            variant="destructive"
            onSelect={() => {
              picked.current = 'dialog'
              onDelete(message)
            }}
          >
            <Trash2Icon />
            Xoá
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

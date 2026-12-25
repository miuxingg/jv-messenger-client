import { useCallback, useEffect, useRef, useSyncExternalStore } from 'react'

/** Đang gõ liên tục thì báo lại sau mỗi khoảng này. */
const RESEND_MS = 3000
/** Không được báo lại thì coi như đã ngừng gõ. Phải dài hơn RESEND_MS. */
const EXPIRE_MS = 5000

export type TypingSignal = { conversationId: string; typing: boolean }
export type TypingEvent = TypingSignal & { userId: string }

const NOBODY: string[] = []
const typingUsers = new Map<string, string[]>()
const timers = new Map<string, ReturnType<typeof setTimeout>>()

const listeners = new Set<() => void>()
const notify = () => listeners.forEach((listener) => listener())
function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/** Ghi nhận một người bắt đầu, còn đang, hoặc ngừng gõ. */
export function setTyping({ conversationId, userId, typing }: TypingEvent) {
  const key = `${conversationId}:${userId}`
  clearTimeout(timers.get(key))
  timers.delete(key)
  if (typing) {
    timers.set(
      key,
      setTimeout(() => setTyping({ conversationId, userId, typing: false }), EXPIRE_MS),
    )
  }

  const current = typingUsers.get(conversationId) ?? NOBODY
  if (current.includes(userId) === typing) return
  typingUsers.set(conversationId, typing ? [...current, userId] : current.filter((id) => id !== userId))
  notify()
}

/** Id của những người đang gõ, ai gõ trước đứng trước. */
export const useTypingUserIds = (conversationId: string) =>
  useSyncExternalStore(subscribe, () => typingUsers.get(conversationId) ?? NOBODY)

let send: ((signal: TypingSignal) => void) | null = null

/** Nối với socket của phiên hiện tại. Gọi hàm trả về khi phiên kết thúc. */
export function connectTyping(sender: (signal: TypingSignal) => void) {
  send = sender
  return () => {
    send = null
    timers.forEach((timer) => clearTimeout(timer))
    timers.clear()
    typingUsers.clear()
    notify()
  }
}

/**
 * Trả về hàm báo cho người khác biết mình có đang gõ không, gọi được ở mỗi lần nội dung thay đổi.
 * Tự báo ngừng gõ khi rời cuộc trò chuyện. Không có conversationId (chưa có cuộc trò chuyện) thì không báo gì.
 */
export function useTypingSignal(conversationId: string | undefined) {
  const lastSentAt = useRef<number | null>(null)

  const signal = useCallback(
    (typing: boolean) => {
      if (!conversationId) return
      const elapsed = lastSentAt.current === null ? Infinity : Date.now() - lastSentAt.current
      if (typing ? elapsed < RESEND_MS : lastSentAt.current === null) return
      lastSentAt.current = typing ? Date.now() : null
      send?.({ conversationId, typing })
    },
    [conversationId],
  )

  useEffect(() => () => signal(false), [signal])
  return signal
}

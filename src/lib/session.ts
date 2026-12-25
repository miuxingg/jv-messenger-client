import { useSyncExternalStore } from 'react'

import { randomUuid } from '@/lib/uuid'

const STORAGE_KEY = 'jv-messenger.session'

export type Tokens = { accessToken: string; refreshToken: string }

/** id giữ nguyên khi gia hạn token, chỉ đổi khi đăng nhập lại. */
type Session = Tokens & { id: string }

type Listener = () => void
const listeners = new Set<Listener>()
const notify = () => listeners.forEach((listener) => listener())

function parse(value: string | null): Session | null {
  try {
    return value ? (JSON.parse(value) as Session) : null
  } catch {
    return null
  }
}

/** Phiên gần nhất kết thúc do người dùng đăng xuất, không phải do hết hạn. */
let loggedOut = false

const read = () => parse(localStorage.getItem(STORAGE_KEY))
const write = (value: Session) => localStorage.setItem(STORAGE_KEY, JSON.stringify(value))

// Đăng nhập/đăng xuất ở tab khác. Tab khác chỉ gia hạn token thì phiên vẫn là phiên cũ, không cần báo.
// key === null nghĩa là localStorage.clear().
window.addEventListener('storage', (event) => {
  if (event.key === null || (event.key === STORAGE_KEY && parse(event.oldValue)?.id !== parse(event.newValue)?.id)) {
    loggedOut = !read()
    notify()
  }
})

export const session = {
  get: read,
  start: ({ accessToken, refreshToken }: Tokens) => {
    loggedOut = false
    write({ id: randomUuid(), accessToken, refreshToken })
    notify()
  },
  /** Thay token của phiên hiện tại mà không báo cho listener, để cache và socket giữ nguyên. */
  renew: ({ accessToken, refreshToken }: Tokens) => {
    const current = read()
    if (current) write({ ...current, accessToken, refreshToken })
  },
  /** Phiên hết hạn. */
  end: () => {
    localStorage.removeItem(STORAGE_KEY)
    notify()
  },
  /** Người dùng tự đăng xuất. */
  logout: () => {
    loggedOut = true
    localStorage.removeItem(STORAGE_KEY)
    notify()
  },
  isLoggedOut: () => loggedOut,
  /** Báo khi bắt đầu hoặc kết thúc một phiên. */
  subscribe: (listener: Listener) => {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  },
}

/** null khi chưa đăng nhập. Component tự render lại khi đăng nhập hoặc đăng xuất. */
export function useSessionId() {
  return useSyncExternalStore(session.subscribe, () => read()?.id ?? null)
}

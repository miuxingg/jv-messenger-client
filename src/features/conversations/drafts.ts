import { useSyncExternalStore } from 'react'

import { releasePreviews, type StagedFile } from '@/features/attachments/use-staged-files'
import { session } from '@/lib/session'

import type { Message, MessageTarget } from './types'

/** Lần gửi bị lỗi: gửi lại đúng nội dung cũ thì dùng lại id, để mạng chập chờn không tạo ra hai tin. */
type FailedAttempt = { id: string; payload: string }

export type Draft = {
  text: string
  files: StagedFile[]
  replyTo: Message | null
  failed?: FailedAttempt
}

const EMPTY: Draft = { text: '', files: [], replyTo: null }

/** Tin đang soạn của từng cuộc trò chuyện. Nằm ngoài component để đổi cuộc trò chuyện không làm mất. */
const drafts = new Map<string, Draft>()
/** Nháp đã chuyển sang key khác: tệp tải xong hoặc tin gửi lỗi sau đó vẫn phải tìm về đúng chỗ. */
const movedKeys = new Map<string, string>()
const resolve = (key: string) => movedKeys.get(key) ?? key

const listeners = new Set<() => void>()
const notify = () => listeners.forEach((listener) => listener())
function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export const getDraftKey = (target: MessageTarget) =>
  'conversationId' in target ? target.conversationId : `user:${target.recipientId}`

export const useDraft = (key: string) => useSyncExternalStore(subscribe, () => drafts.get(resolve(key)) ?? EMPTY)

export function updateDraft(key: string, change: (draft: Draft) => Partial<Draft>) {
  const draft = drafts.get(resolve(key)) ?? EMPTY
  drafts.set(resolve(key), { ...draft, ...change(draft) })
  notify()
}

export function clearDraft(key: string) {
  drafts.delete(resolve(key))
  notify()
}

/** Trả nội dung chưa gửi được về ô soạn, đặt trước phần đã gõ thêm trong lúc chờ. */
export function restoreDraft(key: string, unsent: Draft) {
  updateDraft(key, (draft) => ({
    text: [unsent.text, draft.text].filter(Boolean).join('\n'),
    files: [...unsent.files, ...draft.files],
    replyTo: draft.replyTo ?? unsent.replyTo,
    failed: unsent.failed,
  }))
}

/** Tin đầu tiên vừa tạo ra cuộc trò chuyện: mang phần đang soạn sang đó. */
export function moveDraft(from: string, to: string) {
  movedKeys.set(from, to)
  const draft = drafts.get(from)
  if (!draft) return
  drafts.delete(from)
  restoreDraft(to, draft)
}

// Đổi phiên thì bỏ hết, để người dùng sau không thấy tin đang soạn của người dùng trước.
session.subscribe(() => {
  drafts.forEach(({ files }) => releasePreviews(files))
  drafts.clear()
  movedKeys.clear()
  notify()
})

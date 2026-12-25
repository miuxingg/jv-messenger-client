import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { io, type Socket } from 'socket.io-client'

import { env } from '@/config/env'
import { paths } from '@/config/paths'
import { userQueries } from '@/features/users/queries'
import type { User } from '@/features/users/types'
import { session, useSessionId } from '@/lib/session'

import {
  addMessage,
  refreshConversation,
  removeConversation,
  replaceMessage,
  setLastRead,
  setMemberRead,
} from './cache'
import { conversationQueries } from './queries'
import type { Message } from './types'
import { connectTyping, setTyping, type TypingEvent, type TypingSignal } from './typing'

/** Backend chỉ gửi id, vì mỗi thành viên thấy cuộc trò chuyện một khác. */
type ConversationEvent = { conversationId: string }
type ReadEvent = { conversationId: string; userId: string; lastReadSeq: number }

type ServerEvents = {
  'message:created': (message: Message) => void
  'message:updated': (message: Message) => void
  'message:deleted': (message: Message) => void
  'conversation:created': (event: ConversationEvent) => void
  'conversation:updated': (event: ConversationEvent) => void
  'conversation:left': (event: ConversationEvent) => void
  'conversation:read': (event: ReadEvent) => void
  'conversation:typing': (event: TypingEvent) => void
  'user:updated': (user: User) => void
}

type ClientEvents = {
  typing: (signal: TypingSignal) => void
}

/** Giữ kết nối socket trong suốt phiên đăng nhập và đưa sự kiện vào cache của React Query. */
export function useRealtime() {
  const queryClient = useQueryClient()
  const sessionId = useSessionId()
  const navigate = useNavigate()
  const [isDisconnected, setIsDisconnected] = useState(false)

  useEffect(() => {
    if (!sessionId) return
    let isStopped = false
    let retryTimer: ReturnType<typeof setTimeout>
    const socket: Socket<ServerEvents, ClientEvents> = io(env.socketUrl, {
      // Dạng hàm để mỗi lần kết nối lại đều dùng token mới nhất.
      auth: (send) => send({ token: session.get()?.accessToken }),
    })

    socket.on('connect', () => {
      setIsDisconnected(false)
      // Lấy các tin có thể đã lỡ trong lúc chưa kết nối.
      void queryClient.invalidateQueries({ queryKey: conversationQueries.all() })
    })
    socket.on('connect_error', async () => {
      setIsDisconnected(true)
      if (socket.active) return // mất mạng: socket.io tự thử lại

      // Server từ chối token. Gọi /user/me để lib/axios gia hạn (hoặc kết thúc phiên), rồi nối lại.
      await queryClient.invalidateQueries({ queryKey: userQueries.me().queryKey })
      if (!isStopped) retryTimer = setTimeout(() => socket.connect(), 1000)
    })
    socket.on('disconnect', (reason) => {
      setIsDisconnected(true)
      // Trường hợp duy nhất socket.io không tự kết nối lại.
      if (reason === 'io server disconnect') socket.connect()
    })

    socket.on('message:created', (message) => {
      addMessage(queryClient, message, queryClient.getQueryData(userQueries.me().queryKey)?.id)
      setTyping({ conversationId: message.conversationId, userId: message.sender.id, typing: false })
    })
    socket.on('message:updated', (message) => replaceMessage(queryClient, message))
    socket.on('message:deleted', (message) => replaceMessage(queryClient, message))

    socket.on('conversation:created', ({ conversationId }) => refreshConversation(queryClient, conversationId))
    socket.on('conversation:updated', ({ conversationId }) => refreshConversation(queryClient, conversationId))
    // Chính mình vừa rời nhóm, có thể từ một tab khác đang mở nhóm này.
    socket.on('conversation:left', async ({ conversationId }) => {
      if (window.location.pathname.startsWith(paths.conversation(conversationId))) {
        await navigate(paths.home, { replace: true })
      }
      removeConversation(queryClient, conversationId)
    })

    socket.on('conversation:read', ({ conversationId, userId, lastReadSeq }) => {
      setMemberRead(queryClient, conversationId, userId, lastReadSeq)
      // Chính mình vừa xem, có thể ở một tab khác: cập nhật số tin chưa đọc.
      if (userId === queryClient.getQueryData(userQueries.me().queryKey)?.id) {
        setLastRead(queryClient, conversationId, lastReadSeq)
      }
    })

    socket.on('conversation:typing', setTyping)

    // Mình (có thể ở tab khác) hoặc người đang trò chuyện với mình vừa đổi tên hay ảnh.
    socket.on('user:updated', (user) => {
      queryClient.setQueryData(userQueries.me().queryKey, (me) => (me?.id === user.id ? user : me))
      void queryClient.invalidateQueries({ queryKey: [...userQueries.all(), 'list'] })
      // Tên và ảnh nằm rải rác trong danh sách, thành viên và từng tin nhắn.
      void queryClient.invalidateQueries({ queryKey: conversationQueries.all() })
    })

    // volatile: đang mất kết nối thì bỏ luôn, không dồn lại để gửi sau.
    const disconnectTyping = connectTyping((signal) => socket.volatile.emit('typing', signal))

    return () => {
      isStopped = true
      disconnectTyping()
      clearTimeout(retryTimer)
      socket.off()
      socket.disconnect()
    }
  }, [sessionId, queryClient, navigate])

  return { isDisconnected }
}

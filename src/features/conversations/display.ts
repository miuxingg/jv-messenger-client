import type { Conversation, Message } from './types'

export function getTitle({ name, otherUser, otherMembers }: Conversation) {
  return name || otherUser?.name || otherMembers.map((user) => user.name).join(', ') || 'Nhóm chat'
}

/** Ảnh đại diện của người kia với chat riêng, của nhóm với chat nhóm. */
export const getAvatarProps = (conversation: Conversation) => ({
  id: conversation.otherUser?.id ?? conversation.id,
  avatar: conversation.otherUser?.avatar,
  name: getTitle(conversation),
})

/** Nội dung của tin do hệ thống tạo, hoặc null nếu là tin thường. */
export function getSystemText({ type, sender, metadata }: Message) {
  switch (type) {
    case 'GROUP_RENAMED':
      return metadata?.newName
        ? `${sender.name} đổi tên nhóm thành “${metadata.newName}”`
        : `${sender.name} đã xoá tên nhóm`
    case 'MEMBER_ADDED':
      return `${sender.name} đã thêm ${metadata?.users?.map((user) => user.name).join(', ')}`
    case 'MEMBER_LEFT':
      return `${sender.name} đã rời nhóm`
    default:
      return null
  }
}

/** Nội dung rút gọn trên một dòng của tin thường. */
export function getBody({ deletedAt, content, attachments }: Message) {
  if (deletedAt) return 'Tin nhắn đã bị xoá'
  const attachment = attachments.at(-1)
  return content || (attachment?.type === 'FILE' ? `Tệp: ${attachment.fileName}` : 'Ảnh')
}

export function getPreview(message: Message | null, myId?: string) {
  if (!message) return 'Chưa có tin nhắn'

  const system = getSystemText(message)
  if (system) return system

  const body = getBody(message)
  return message.sender.id === myId ? `Bạn: ${body}` : body
}

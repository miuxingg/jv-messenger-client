import { useQuery } from '@tanstack/react-query'

import { getAttachment } from './api'
import type { Attachment } from './types'

/** Thời gian còn lại trước khi cần đổi url, tính dư một phút. */
const timeLeft = ({ urlExpiresAt }: Attachment) => Date.parse(urlExpiresAt) - 60_000 - Date.now()

/** Url của ảnh và tệp chỉ sống vài phút: hook này tự đổi url mới khi tệp còn hiện trên màn hình. */
export function useAttachment(attachment: Attachment) {
  const { data } = useQuery({
    queryKey: ['attachments', attachment.id],
    queryFn: ({ signal }) => getAttachment(attachment.id, signal),
    initialData: attachment,
    staleTime: ({ state }) => Math.max(0, Date.parse(state.data!.urlExpiresAt) - 60_000 - state.dataUpdatedAt),
    refetchInterval: ({ state }) => Math.max(30_000, timeLeft(state.data!)),
  })
  return data
}

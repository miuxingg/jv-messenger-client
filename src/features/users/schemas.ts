import { z } from 'zod'

import { boundedText } from '@/lib/schema'

/** Khớp với UpdateMeRequest của backend, dùng chung cho đăng ký và cập nhật thông tin. */
export const profileSchema = z.object({
  name: boundedText('Tên hiển thị', 5, 25),
  /** Mã màu hoặc link ảnh. */
  avatar: z.string(),
})

export type ProfileInput = z.infer<typeof profileSchema>

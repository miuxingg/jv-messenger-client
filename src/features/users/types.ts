export type User = {
  id: string
  name: string
  /** Mã màu hoặc link ảnh, null nếu chưa chọn. */
  avatar: string | null
}

/** Trường không gửi thì backend giữ nguyên. */
export type UpdateMeInput = { name?: string; avatar?: string }

export type FindUsersParams = { name: string; page: number; pageSize: number }

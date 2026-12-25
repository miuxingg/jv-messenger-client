import { z } from 'zod'

import { profileSchema } from '@/features/users/schemas'
import { boundedText } from '@/lib/schema'

const username = boundedText('Tên đăng nhập', 5, 25)

/** Khớp với RegisterRequest.PASSWORD_PATTERN của backend, dùng cho cả đăng nhập. Ký tự đặc biệt là các dấu ASCII. */
const passwordParts = [
  ['chữ thường', /[a-z]/],
  ['chữ hoa', /[A-Z]/],
  ['số', /[0-9]/],
  ['ký tự đặc biệt', /[!-/:-@[-`{-~]/],
] as const

export const PASSWORD_HINT = '8–20 ký tự, gồm chữ thường, chữ hoa, số và ký tự đặc biệt (như ! @ # _).'

// Không trim mật khẩu.
const password = z
  .string()
  .min(8, 'Mật khẩu cần ít nhất 8 ký tự')
  .max(20, 'Mật khẩu tối đa 20 ký tự')
  .superRefine((value, context) => {
    const missing = passwordParts.filter(([, pattern]) => !pattern.test(value)).map(([label]) => label)
    if (missing.length > 0) context.addIssue({ code: 'custom', message: `Mật khẩu còn thiếu: ${missing.join(', ')}` })
  })

export const loginSchema = z.object({ username, password })

export const registerSchema = loginSchema.extend(profileSchema.shape)

export type LoginInput = z.infer<typeof loginSchema>
export type RegisterInput = z.infer<typeof registerSchema>

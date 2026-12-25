import { z } from 'zod'

/** Chuỗi bắt buộc, đã bỏ khoảng trắng hai đầu, có giới hạn độ dài. */
export const boundedText = (label: string, min: number, max: number) =>
  z
    .string()
    .trim()
    .min(min, `${label} cần ít nhất ${min} ký tự`)
    .max(max, `${label} tối đa ${max} ký tự`)

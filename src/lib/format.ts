const time = new Intl.DateTimeFormat('vi-VN', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
const dayMonth = new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit' })
const fullDate = new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })

export const isSameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString()

export const formatTime = (iso: string) => time.format(new Date(iso))

/** Giờ nếu là hôm nay, còn lại là ngày. */
export function formatWhen(iso: string) {
  const date = new Date(iso)
  const now = new Date()
  if (isSameDay(date, now)) return time.format(date)
  return (date.getFullYear() === now.getFullYear() ? dayMonth : fullDate).format(date)
}

export function formatDay(iso: string) {
  const date = new Date(iso)
  const now = new Date()
  const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1)
  if (isSameDay(date, now)) return 'Hôm nay'
  if (isSameDay(date, yesterday)) return 'Hôm qua'
  return fullDate.format(date)
}

export function formatFileSize(bytes: number) {
  const mb = bytes / 1024 / 1024
  if (mb >= 1) return `${mb.toLocaleString('vi-VN', { maximumFractionDigits: 1 })} MB`
  return `${Math.max(1, Math.round(bytes / 1024))} KB`
}

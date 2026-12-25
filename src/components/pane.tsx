import { ChevronLeftIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'

import { paths } from '@/config/paths'
import { cn } from '@/lib/utils'

type PaneHeaderProps = {
  title: string
  avatar?: ReactNode
  /** Màn hình cha. Có giá trị thì nút quay lại hiện ở mọi kích thước, không chỉ trên điện thoại. */
  backTo?: string
  /** Các nút bên phải tiêu đề. */
  actions?: ReactNode
}

/** Thanh tiêu đề của khung bên phải. Trên điện thoại có nút quay về danh sách. */
export function PaneHeader({ title, avatar, backTo, actions }: PaneHeaderProps) {
  return (
    <header
      className={cn(
        'flex min-h-17 shrink-0 items-center gap-3 bg-background py-2.5 pr-3 pl-1 tablet:py-3 tablet:pr-28 desktop:pr-32',
        backTo ? 'tablet:pl-4' : 'tablet:pl-10',
      )}
    >
      <Link
        to={backTo ?? paths.home}
        aria-label={backTo ? 'Quay lại' : 'Về danh sách'}
        className={cn(
          'flex size-11 shrink-0 items-center justify-center rounded-lg outline-ring focus-visible:outline-3',
          !backTo && 'tablet:hidden',
        )}
      >
        <ChevronLeftIcon />
      </Link>
      {avatar}
      <h2 className="min-w-0 truncate font-heading text-[22px] leading-[1.3] font-semibold">{title}</h2>
      {actions && <div className="ml-auto flex shrink-0">{actions}</div>}
    </header>
  )
}

/** Trang phụ nằm trong khung bên phải: tiêu đề và phần nội dung cuộn được. */
export function Pane({ title, backTo, children }: { title: string; backTo?: string; children: ReactNode }) {
  return (
    <>
      <PaneHeader title={title} backTo={backTo} />
      <div className="min-h-0 flex-1 overflow-y-auto px-3.5 py-5 tablet:p-6 desktop:px-10 desktop:py-7">
        <div className="mx-auto max-w-2xl">{children}</div>
      </div>
    </>
  )
}

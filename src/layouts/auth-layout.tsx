import { Outlet, useMatch } from 'react-router'

import { BrandArt } from '@/components/brand'
import { paths } from '@/config/paths'
import { cn } from '@/lib/utils'

export function AuthLayout() {
  // Form đăng ký dài hơn, nên trên điện thoại phần thương hiệu chỉ còn một dải mỏng.
  const compact = !!useMatch(paths.register)

  return (
    <main className="flex h-dvh flex-col overflow-y-auto tablet:flex-row tablet:overflow-hidden">
      <div
        className={cn(
          'flex shrink-0 flex-col items-center justify-center gap-4 overflow-hidden bg-wall tablet:h-auto tablet:w-1/2 tablet:gap-12 tablet:p-8 desktop:p-12',
          compact ? 'h-20 px-6' : 'h-80 p-6',
        )}
      >
        <BrandArt
          className={cn('h-37.5 min-h-0 max-w-100 tablet:block tablet:h-auto tablet:w-full', compact && 'hidden')}
        />
        <div className="flex w-full max-w-120 shrink-0 flex-col gap-2.5 tablet:max-w-100">
          <p
            className={cn(
              'font-heading leading-none font-extrabold tracking-[-0.03em] tablet:text-[64px] desktop:text-[84px]',
              compact ? 'text-[42px]' : 'text-[56px]',
            )}
          >
            DukeTalk
          </p>
          <p
            className={cn(
              'text-[15px] leading-[1.45] text-muted-foreground tablet:block tablet:text-[17px] desktop:text-[19px]',
              compact && 'hidden',
            )}
          >
            Tán gẫu thoải mái, phong thái công tước.
          </p>
        </div>
      </div>
      <div className="flex flex-1 px-6 pt-7 pb-6 tablet:overflow-y-auto tablet:p-10">
        <div className="mx-auto flex w-full max-w-120 flex-col gap-5 tablet:my-auto tablet:max-w-100">
          <Outlet />
        </div>
      </div>
    </main>
  )
}

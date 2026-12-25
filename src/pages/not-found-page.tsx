import { Link } from 'react-router'

import { Button } from '@/components/ui/button'
import { paths } from '@/config/paths'

export default function NotFoundPage() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-3 p-4 text-center">
      <h1 className="text-xl font-semibold">Không tìm thấy trang</h1>
      <Button asChild variant="outline">
        <Link to={paths.home}>Về trang chủ</Link>
      </Button>
    </main>
  )
}

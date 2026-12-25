import { Pane } from '@/components/pane'
import { ProfileForm } from '@/features/users/components/profile-form'
import { useCurrentUser } from '@/features/users/queries'

export default function ProfilePage() {
  // PrivateRoute đã tải sẵn, nên ở đây dữ liệu lấy từ cache.
  const { data: user } = useCurrentUser()
  if (!user) return null

  return (
    <Pane title="Cập nhật thông tin">
      <ProfileForm user={user} />
    </Pane>
  )
}

import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router'
import { toast } from 'sonner'

import { ConfirmDialog } from '@/components/confirm-dialog'
import { ErrorState } from '@/components/error-state'
import { FormInput } from '@/components/form-input'
import { Pane } from '@/components/pane'
import { Button } from '@/components/ui/button'
import { UserAvatar } from '@/components/user-avatar'
import { paths } from '@/config/paths'
import { ThreadSpinner } from '@/features/conversations/components/conversation-thread'
import { useAddMembers, useLeaveGroup, useRenameGroup } from '@/features/conversations/mutations'
import { conversationQueries } from '@/features/conversations/queries'
import type { ConversationDetail, Member } from '@/features/conversations/types'
import { UserPicker } from '@/features/users/components/user-picker'
import { useCurrentUser } from '@/features/users/queries'
import type { User } from '@/features/users/types'

export default function GroupInfoPage() {
  const { conversationId = '' } = useParams()
  const { data, error, refetch } = useQuery(conversationQueries.detail(conversationId))
  const backTo = paths.conversation(conversationId)

  if (data?.conversation.type === 'DIRECT') return <Navigate to={backTo} replace />

  return (
    <Pane title="Thông tin nhóm" backTo={backTo}>
      {data ? (
        <GroupInfo key={conversationId} detail={data} />
      ) : error ? (
        <ErrorState message={error.message} onRetry={() => void refetch()} />
      ) : (
        <ThreadSpinner />
      )}
    </Pane>
  )
}

function GroupInfo({ detail: { conversation, members } }: { detail: ConversationDetail }) {
  return (
    <div className="flex flex-col gap-8">
      <RenameForm id={conversation.id} currentName={conversation.name ?? ''} />
      <Members id={conversation.id} members={members} />
      <LeaveButton id={conversation.id} />
    </div>
  )
}

function RenameForm({ id, currentName }: { id: string; currentName: string }) {
  const [name, setName] = useState(currentName)
  const [syncedName, setSyncedName] = useState(currentName)
  if (currentName !== syncedName) {
    setSyncedName(currentName)
    // Người khác vừa đổi tên nhóm: cập nhật ô nhập, trừ khi mình đang sửa dở.
    if (name === syncedName) setName(currentName)
  }
  const rename = useRenameGroup(id)

  return (
    <form
      className="flex items-end gap-2.5"
      onSubmit={(event) => {
        event.preventDefault()
        rename.mutate(name.trim(), { onSuccess: () => toast.success('Đã đổi tên nhóm.') })
      }}
    >
      <FormInput
        id="group-name"
        label="Tên nhóm"
        placeholder="Để trống thì hiện tên các thành viên"
        maxLength={50}
        value={name}
        onChange={(event) => setName(event.target.value)}
      />
      <Button type="submit" size="cta" disabled={name.trim() === currentName || rename.isPending}>
        Lưu
      </Button>
    </form>
  )
}

function Members({ id, members }: { id: string; members: Member[] }) {
  const { data: me } = useCurrentUser()
  const [isAdding, setIsAdding] = useState(false)
  const [selected, setSelected] = useState<User[]>([])
  const add = useAddMembers(id)

  const close = () => {
    setIsAdding(false)
    setSelected([])
  }

  return (
    <section className="flex flex-col gap-3">
      <div className="flex min-h-11 items-center justify-between gap-3">
        <h3 className="font-heading text-lg font-semibold">{members.length} thành viên</h3>
        <Button variant="link" className="h-11" onClick={isAdding ? close : () => setIsAdding(true)}>
          {isAdding ? 'Huỷ' : 'Thêm người'}
        </Button>
      </div>

      {isAdding ? (
        <>
          <Button
            size="cta"
            disabled={selected.length === 0 || add.isPending}
            onClick={() => add.mutate(selected.map((user) => user.id), { onSuccess: close })}
          >
            {selected.length === 0 ? 'Chọn ít nhất một người' : `Thêm ${selected.length} người vào nhóm`}
          </Button>
          <UserPicker selected={selected} onChange={setSelected} excludedIds={members.map((m) => m.userId)} />
        </>
      ) : (
        <ul>
          {members.map(({ userId, name, avatar, role }) => (
            <li key={userId} className="flex items-center gap-3.5 px-3 py-2">
              <UserAvatar id={userId} name={name} avatar={avatar} />
              <span className="min-w-0 truncate font-semibold">{name}</span>
              {userId === me?.id && <span className="text-sm text-muted-foreground">Bạn</span>}
              {role === 'OWNER' && <span className="ml-auto text-sm text-muted-foreground">Trưởng nhóm</span>}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function LeaveButton({ id }: { id: string }) {
  const navigate = useNavigate()
  const [isConfirming, setIsConfirming] = useState(false)
  const leave = useLeaveGroup(id)

  return (
    <>
      <Button variant="destructive" size="cta" disabled={leave.isPending} onClick={() => setIsConfirming(true)}>
        Rời nhóm
      </Button>
      <ConfirmDialog
        open={isConfirming}
        title="Rời nhóm?"
        description="Bạn sẽ không xem được tin nhắn của nhóm cho tới khi có người thêm lại."
        confirmLabel="Rời nhóm"
        onClose={() => setIsConfirming(false)}
        onConfirm={() => leave.mutate(undefined, { onSuccess: () => void navigate(paths.home, { replace: true }) })}
      />
    </>
  )
}

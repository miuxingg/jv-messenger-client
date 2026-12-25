import { useState } from 'react'
import { useNavigate } from 'react-router'

import { FormInput } from '@/components/form-input'
import { Pane } from '@/components/pane'
import { Button } from '@/components/ui/button'
import { paths } from '@/config/paths'
import { useCreateGroup } from '@/features/conversations/mutations'
import { UserPicker } from '@/features/users/components/user-picker'
import { useCurrentUser } from '@/features/users/queries'
import type { User } from '@/features/users/types'

export default function NewGroupPage() {
  const navigate = useNavigate()
  const { data: me } = useCurrentUser()
  const [name, setName] = useState('')
  const [selected, setSelected] = useState<User[]>([])
  const create = useCreateGroup()

  return (
    <Pane title="Tạo nhóm">
      <form
        className="flex flex-col gap-5"
        onSubmit={(event) => {
          event.preventDefault()
          create.mutate(
            { name: name.trim() || undefined, memberIds: selected.map((user) => user.id) },
            { onSuccess: ({ conversation }) => void navigate(paths.conversation(conversation.id)) },
          )
        }}
      >
        <FormInput
          id="group-name"
          label="Tên nhóm (không bắt buộc)"
          maxLength={50}
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
        <Button type="submit" size="cta" disabled={selected.length === 0 || create.isPending}>
          {selected.length === 0 ? 'Chọn ít nhất một người' : `Tạo nhóm với ${selected.length} người`}
        </Button>
        <UserPicker selected={selected} onChange={setSelected} excludedIds={me ? [me.id] : []} />
      </form>
    </Pane>
  )
}

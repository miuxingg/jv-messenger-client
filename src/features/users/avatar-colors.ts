export const AVATAR_COLORS = [
  { label: 'Xanh dương', value: '#A9D3F8' },
  { label: 'Xanh bạc hà', value: '#BFE8D8' },
  { label: 'Tím nhạt', value: '#D3D3F7' },
  { label: 'Hồng nhạt', value: '#F7CFDC' },
  { label: 'Cam đào', value: '#FAD5C0' },
  { label: 'Vàng kem', value: '#F7E7B0' },
]

/** Người chưa chọn màu thì suy ra từ id, để luôn có một màu cố định. */
export function getDefaultColor(id: string) {
  const hash = [...id].reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) >>> 0, 0)
  return AVATAR_COLORS[hash % AVATAR_COLORS.length].value
}

/** Chữ cái đầu của tên gọi: "Ngọc Hà" thành "H". */
export function getInitial(name: string) {
  const givenName = name.trim().split(/\s+/).at(-1) ?? ''
  return ([...givenName][0] ?? '').toUpperCase()
}

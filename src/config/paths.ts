/** Nơi duy nhất khai báo URL của các màn hình. */
export const paths = {
  login: '/login',
  register: '/register',
  home: '/',
  conversation: (id = ':conversationId') => `/c/${id}`,
  searchMessages: (id = ':conversationId') => `/c/${id}/search`,
  groupInfo: (id = ':conversationId') => `/c/${id}/info`,
  newGroup: '/groups/new',
  users: '/users',
  /** Nhắn cho một người, kể cả khi chưa có cuộc trò chuyện. */
  directMessage: (userId = ':userId') => `/users/${userId}`,
  profile: '/profile',
} as const

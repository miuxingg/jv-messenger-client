/** Lời báo lỗi theo ErrorCode của backend, vì backend trả message bằng tiếng Anh. */
export const ERROR_MESSAGES: Partial<Record<string, string>> = {
  COMMON_400: 'Thông tin chưa hợp lệ. Vui lòng kiểm tra lại.',
  COMMON_400_1: 'Yêu cầu không hợp lệ.',
  COMMON_401: 'Bạn cần đăng nhập để tiếp tục.',
  COMMON_403: 'Bạn không có quyền thực hiện thao tác này.',
  COMMON_404: 'Không tìm thấy nội dung này.',
  COMMON_405: 'Thao tác không được hỗ trợ.',
  COMMON_500: 'Máy chủ gặp lỗi. Vui lòng thử lại sau.',

  AUTH_001: 'Sai tên đăng nhập hoặc mật khẩu.',
  AUTH_002: 'Tên đăng nhập đã có người dùng.',
  AUTH_003: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.',

  USER_001: 'Không tìm thấy người dùng.',

  MSG_001: 'Không tìm thấy cuộc trò chuyện.',
  MSG_002: 'Không tìm thấy tin nhắn được trả lời.',
  MSG_003: 'Cuộc trò chuyện này không phải là nhóm.',
  MSG_004: 'Không tìm thấy tin nhắn.',
  MSG_005: 'Chỉ người gửi mới sửa hoặc xoá được tin nhắn này.',

  FILE_001: 'Không tìm thấy tệp.',
  FILE_002: 'Tệp chưa được tải lên hoặc đã bị thay đổi.',
  FILE_003: 'Tệp không hợp lệ.',
  FILE_004: 'Tệp quá lớn.',
  FILE_005: 'Tệp đang được xử lý.',
  FILE_006: 'Tệp chưa sẵn sàng hoặc đã được gửi.',
  FILE_007: 'Kho lưu trữ tệp đang gặp sự cố. Vui lòng thử lại sau.',
}

# DukeTalk (jv-messenger-client)

Giao diện web cho backend `jv-messenger`: React, TypeScript, Vite, Tailwind CSS, shadcn/ui, TanStack Query, axios và React Router.

## Chạy dự án

Backend cần chạy ở `http://localhost:8080`.

```bash
npm install
npm run dev      # http://localhost:5173
npm run lint
npm run build    # kiểm tra kiểu rồi build vào dist/
```

Muốn đổi cấu hình thì chép `.env.example` thành `.env.local`. `VITE_API_BASE_URL` có thể là đường dẫn tương đối (khi dev đi qua proxy của Vite) hoặc URL đầy đủ của backend.

Tin nhắn tức thì đi qua Socket.IO ở `VITE_SOCKET_URL`. Bỏ trống thì client nối tới cổng 9092 trên cùng máy chủ với trang web; khi deploy sau reverse proxy cần đặt biến này.

## Cấu trúc

```
src/
  app/          Component gốc và các provider
  components/   Component dùng chung; ui/ do shadcn sinh ra
  config/       Biến môi trường và URL các màn hình
  features/     Code theo nghiệp vụ: api, queries, mutations, schemas, components
  layouts/      Khung giao diện cho nhóm màn hình
  lib/          axios, query client, token, xử lý lỗi
  pages/        Mỗi file là một màn hình
  routes/       Router và các guard
```

## Thêm một màn hình

1. Khai báo URL trong `src/config/paths.ts`.
2. Tạo `src/pages/<ten>-page.tsx` với `export default`.
3. Thêm route vào `src/routes/router.tsx`:
   - trong `PrivateRoute` nếu cần đăng nhập;
   - trong `GuestRoute` nếu chỉ dành cho người chưa đăng nhập;
   - ngoài cả hai nếu ai cũng xem được.

## Quy ước

- Dữ liệu từ server nằm trong cache của TanStack Query, không chép sang `useState`.
- Query key khai báo trong `features/<ten>/queries.ts` bằng `queryOptions`.
- Sự kiện socket được đưa vào cache tại `features/conversations/use-realtime.ts`; component chỉ đọc từ cache.
- Mọi lỗi API là `ApiError`. Mutation lỗi sẽ tự hiện toast, trừ khi đặt `meta: { skipErrorToast: true }`.
- Thêm component shadcn bằng `npx shadcn@latest add <ten>`.

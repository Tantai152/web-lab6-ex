# Task Decomposition — Lab 6 `ex-0` (Exercise 0.1 + 0.2)

- [x] **Task 1 (0.1): Scaffold `client/` React 19 + Vite 5 + TS Strict & Firebase Modular**
  Khởi tạo `client/package.json` (khóa `@vitejs/plugin-react: "^4.3.0"`), `tsconfig.json` (`strict: true`), `vite.config.ts`, `index.html`, `src/main.tsx` dùng `createRoot`, `src/config/firebase.ts` đọc `VITE_*`, và `src/schemas/auth.schema.ts` + `post.schema.ts`.
- [x] **Task 2 (0.1): Implement `useAuth` Hook & Accessible `<dialog>` AuthModal**
  Tạo `useAuth.ts` đăng ký `onAuthStateChanged` đúng 1 lần (`[]` deps, có `unsubscribe` cleanup, hỗ trợ mock auth khi chưa cấu hình `VITE_FIREBASE_*`). Tạo `AuthModal.tsx` dùng native `<dialog>`, `useId()`, `<label htmlFor>`, native `<form onSubmit>`, validate bằng Zod.
- [x] **Task 3 (0.2): Implement Native `FormData` PostComposer**
  Tạo `PostComposer.tsx` dùng browser native `FormData` (không import `'form-data'`, không tự set multipart boundary header), validate với Zod, fallback thêm post local khi `fetch()` tới backend lỗi `ERR_CONNECTION_REFUSED`.
- [x] **Task 4 (0.2): Implement `useDeltaFeed` Hook with Pusher Deduplication & Cleanup**
  Tạo `src/data/mockPosts.ts` và `src/hooks/useDeltaFeed.ts`: merge delta event theo `_id` (không refetch full `/posts`), cleanup `channel.unbind_all()` và `pusher.disconnect()`. Thêm nút simulate incoming Pusher event để test offline.
- [x] **Task 5 (0.2): Implement `FeedList` & `PostCard` with Stable Keys & Semantic HTML**
  Render danh sách bằng `key={post._id}`, không có `console.log` trong JSX, không có `postDat` typo, không có `<center>`, thay clickable `<div className="post__option">` bằng semantic `<button type="button">`, dùng `src={post.imageUrl || undefined}`.
- [x] **Task 6: Assemble `App.tsx`, Styling, Verify `tsc --noEmit` & Build**
  Hoàn thiện giao diện tối giản sạch đẹp trong `App.tsx` + `index.css`, chạy `npm run typecheck` (`tsc --noEmit`) và `npm run build` trong `client/` đảm bảo 0 lỗi.

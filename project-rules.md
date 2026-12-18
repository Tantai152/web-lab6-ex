# Project Rules — Lab 6 Exercise 0 (ex-0: 0.1 + 0.2)

## Tech Stack & Versions
- Frontend: `client/` — React 19, TypeScript (`strict: true`), Vite 5 (`"^5.4.0"`), **`"@vitejs/plugin-react": "^4.3.0"`** (BẮT BUỘC khóa bản 4.3.0).
- Validation: `zod` cho credential/registration payload & post schema.
- Auth: Firebase v10+ Modular SDK (`firebase/app`, `firebase/auth` — tree-shakeable).
- Realtime: `pusher-js` (kèm fallback/mock simulator khi thiếu key hoặc offline).

## Architecture & Anti-Monolithic
- `client/src/config/firebase.ts`: Khởi tạo Firebase bằng biến môi trường `VITE_*`, không hardcode secret.
- `client/src/schemas/`: Chứa Zod schemas (`auth.schema.ts`, `post.schema.ts`).
- `client/src/hooks/`: Custom hooks (`useAuth.ts`, `useDeltaFeed.ts`).
- `client/src/components/`: `AuthModal.tsx`, `PostComposer.tsx`, `FeedList.tsx`, `PostCard.tsx`.
- `client/src/data/mockPosts.ts`: Fallback mock data khi không có backend/MongoDB local.

## Strict Code Contracts (Exercise 0.1 & 0.2)
- **0.1 (Core Runtime & Auth Hygiene):**
  - BẮT BUỘC dùng `createRoot` từ `react-dom/client` (CẤM `ReactDOM.render`).
  - TypeScript strict mode (`"strict": true`) + Zod runtime validation.
  - CẤM `useEffect` phụ thuộc `[user, username]` gây re-subscribe `onAuthStateChanged` theo keystroke.
  - Native accessible `<dialog>` cho Auth modal; mọi input có `<label htmlFor={id}>` gắn với `useId()`.
  - Dùng native form `onSubmit` (CẤM gắn submit vào button `onClick`).
  - CẤM thẻ `<center>` lỗi thời và CẤM Firebase v8 namespace (`firebase.auth()`).
- **0.2 (Feed Hygiene & Delta Sync):**
  - BẮT BUỘC dùng browser native `FormData` (CẤM import package Node.js `'form-data'`, CẤM set tay header `Content-Type: multipart/form-data`).
  - Sửa/loại bỏ lỗi typo `postDat` (`ReferenceError`).
  - Mọi `.map()` trong feed bắt buộc dùng `key={post._id}` ổn định.
  - Bỏ `console.log` trong JSX ternary; thay clickable `<div className="post__option">` bằng semantic `<button type="button">`.
  - Pusher delta sync: prepend post mới và deduplicate theo `_id` (KHÔNG refetch toàn bộ `/posts`).
  - Cleanup bắt buộc trong `useEffect`: `channel.unbind_all()` và `pusher.disconnect()`.

## React 19 & Local Environment Safety
- KHÔNG lồng children vào void tags (`<input>`, `<img>`, `<track>`).
- KHÔNG truyền chuỗi rỗng `src=""` vào `<img>`/`<video>` (dùng `src={url || undefined}`).
- App phải chạy độc lập trên frontend bằng mock/fallback data khi backend offline (`ERR_CONNECTION_REFUSED`).

# Task Decomposition — Lab 6 `ex-1` (Exercise 1.1 + 1.2)

- [x] **Task 1 (1.2): Scaffold `server/` Express 5 + Mongoose 8 + Multer >= 2.3.0**
  Tạo `server/package.json` (`express@^5`, `mongoose@^8`, `multer@^2.3.0`, `zod`, TypeScript strict), `server/tsconfig.json`, `server/src/config/db.ts` (không có `useNewUrlParser`/`useUnifiedTopology`), `server/src/models/Post.ts` (`authorUid`, `mediaUrl`, `caption`, `timestamps: true`, compound index `{ authorUid: 1, createdAt: -1 }`).
- [x] **Task 2 (1.2): Implement Magic-Byte Validator & Hardened Multer Avatar Middleware**
  Tạo `server/src/utils/magicBytes.ts` kiểm tra header nhị phân thực tế (JPEG/PNG/WEBP/GIF) và `server/src/middlewares/avatarUpload.ts` dùng `multer.memoryStorage()` với `limits.fileSize <= 5MB`.
- [x] **Task 3 (1.1 & 1.2): Implement Express 5 Presigned Signing API & Metadata Routes**
  Tạo `server/src/routes/media.routes.ts` (POST `/api/media/presign` validate bằng Zod, bind `ContentType`, `expiresIn: 300`, HMAC-SHA256 mock/real R2-S3 signing; POST `/api/media/avatar` dùng magic bytes middleware) và `server/src/routes/post.routes.ts` (GET/POST `/api/posts` async/await thuần không try/catch thừa) + error middleware trong `server/src/app.ts`.
- [ ] **Task 4 (1.1): Scaffold `client/` React 19 + Vite 5 + TS Strict**
  Tạo `client/package.json` (khóa `"@vitejs/plugin-react": "^4.3.0"`), `tsconfig.json` (`strict: true`), `vite.config.ts`, `index.html`, `src/main.tsx` (`createRoot`), `src/types/media.ts`, `src/utils/magicBytes.ts` (client pre-check). Chạy `npm install` trong `client/`.
- [ ] **Task 5 (1.1): Build 3-Step Direct-Upload Pipeline Hook & Components**
  Tạo `client/src/hooks/useDirectUpload.ts` (thực thi luồng Request Presigned URL -> Direct PUT -> Save Metadata, kèm mock/fallback tự động khi `fetch()` gặp `ERR_CONNECTION_REFUSED`, có log từng bước + đếm ngược `expiresIn: 300s`). Tạo `DirectUploader.tsx` và `MediaGallery.tsx` (preview ảnh dùng `src={url || undefined}`).
- [ ] **Task 6: Assemble `App.tsx`, Styling, Typecheck & Build**
  Hoàn thiện UI trực quan hiển thị pipeline 3 bước (kèm thanh tiến trình, trạng thái check magic bytes, TTL 300s) + gallery metadata. Chạy `npm run typecheck` cho cả `server/` & `client/` và `npm run build` cho `client/`.

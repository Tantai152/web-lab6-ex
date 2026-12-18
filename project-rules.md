# Project Rules — Lab 6 Exercise 1 (ex-1: 1.1 + 1.2)

## Tech Stack & Versions
- Backend (`server/`): Express 5, Mongoose 8, TypeScript (`strict: true`), `zod`, **`multer >= 2.3.0`** (vá lỗ hổng DoS `GHSA-qvfw-j98x-7q72`).
- Frontend (`client/`): React 19, TypeScript (`strict: true`), Vite 5 (`"^5.4.0"`), **`"@vitejs/plugin-react": "^4.3.0"`** (BẮT BUỘC khóa bản 4.3.0).

## Strict Code Contracts (Exercise 1.1 & 1.2)
- **1.1 (Direct Upload Architecture — Replacing Legacy GridFS):**
  - CẤM dùng `gridfs-stream` hoặc `multer-gridfs-storage`.
  - Luồng 3 bước chuẩn: (1) Client gửi metadata (MIME type, byte size) xin Presigned URL từ Express 5; (2) Client PUT/upload binary trực tiếp lên R2/S3/Cloudinary (bỏ qua RAM app server); (3) Client gửi JSON nhẹ chứa `mediaUrl` (CDN URL) + `caption` về Express 5 để lưu MongoDB.
- **1.2 (Express 5, Mongoose 8 & Upload Security):**
  - CẤM `useNewUrlParser`, `useUnifiedTopology` và Mongoose 5 error-first callbacks.
  - Dùng `async/await` thuần trong Express 5 route handlers (KHÔNG bọc `try/catch` thừa; Express 5 tự forward rejected promise sang error middleware).
  - Mongoose `Post` schema strict gồm: `authorUid`, `mediaUrl`, `caption`, `timestamps: true`, và compound index tối ưu `.sort({ createdAt: -1 })`.
  - Presigned URL phải bind chặt `ContentType` và giới hạn thời gian sống `expiresIn <= 300` (5 phút).
  - Route proxy avatar nhỏ qua `multer`: bắt buộc `multer >= 2.3.0`, `limits: { fileSize: 5 * 1024 * 1024 }` (<= 5MB), và kiểm tra binary **magic bytes** (JPEG/PNG/WEBP/GIF) chống giả mạo đuôi file thực thi.

## React 19 & Local Environment Safety
- Không có MongoDB local: CHỈ cung cấp `server/.env.example`, không yêu cầu bật MongoDB thật.
- `client/` BẮT BUỘC có mock/fallback simulator đầy đủ luồng 3 bước (Presigned -> Direct PUT progress -> Save Metadata) khi backend offline (`ERR_CONNECTION_REFUSED`).
- KHÔNG lồng children vào void tags (`<input>`, `<img>`, `<track>`), KHÔNG truyền `src=""` (dùng `src={url || undefined}`).

# AI Failure Audit — Lab 6 `ex-1`

## Vulnerability 01: Deprecated GridFS & Mongoose 5 Connection Flags
- **AI Prompt used:** (Cập nhật nếu gặp lỗi khi chạy Zed Agent)
- **AI Generated Code (Error):** Cài `gridfs-stream` hoặc truyền `{ useNewUrlParser: true, useUnifiedTopology: true }` vào `mongoose.connect()`.
- **Risk:** Lỗi tương thích trên MongoDB Driver v6+/Mongoose 8, bloat RAM DB và không cache được qua CDN.
- **Detection Method:** Kiểm tra `server/package.json` và `server/src/config/db.ts`.
- **Engineering Refactor:** Dùng kiến trúc Presigned Direct Upload (R2/S3/Cloudinary) và gọi `mongoose.connect(uri)` sạch.

## Vulnerability 02: Extension-Only Upload Validation & Outdated Multer
- **AI Prompt used:** (Cập nhật nếu gặp lỗi khi chạy Zed Agent)
- **AI Generated Code (Error):** Dùng `multer < 2.3.0` và chỉ kiểm tra `file.mimetype` hoặc đuôi `.jpg/.png`.
- **Risk:** Dính lỗ hổng multipart boundary DoS (`GHSA-qvfw-j98x-7q72`) và cho phép giả mạo file thực thi đổi đuôi ảnh.
- **Detection Method:** Kiểm tra version `multer` trong `package.json` và audit middleware upload.
- **Engineering Refactor:** Nâng `multer >= 2.3.0`, giới hạn `fileSize <= 5MB` và xác thực binary magic bytes trước khi chấp nhận file.

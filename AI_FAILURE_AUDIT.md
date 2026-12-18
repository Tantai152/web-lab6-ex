# AI Failure Audit — Lab 6 `ex-0`

## Vulnerability 01: Keystroke `onAuthStateChanged` Re-subscription Storm
- **AI Prompt used:** (Cập nhật nếu gặp lỗi khi chạy Zed Agent)
- **AI Generated Code (Error):** `useEffect(() => { onAuthStateChanged(auth, ...); }, [user, username]);`
- **Risk:** Gây network/listener storm trên mỗi ký tự gõ vào input username và rò rỉ listener.
- **Detection Method:** Kiểm tra dependency array trong `useAuth.ts` và đếm số lần subscribe trên Console.
- **Engineering Refactor:** Tách listener vào `useEffect(..., [])` duy nhất kèm hàm `return () => unsubscribe()`.

## Vulnerability 02: Node.js `form-data` & Manual Multipart Boundary in Browser
- **AI Prompt used:** (Cập nhật nếu gặp lỗi khi chạy Zed Agent)
- **AI Generated Code (Error):** `import FormData from 'form-data'` kèm header `'Content-Type': 'multipart/form-data'`.
- **Risk:** Crash runtime trên trình duyệt và làm hỏng boundary khiến server không parse được multipart body.
- **Detection Method:** Audit import trong `PostComposer.tsx` và kiểm tra Network request header.
- **Engineering Refactor:** Dùng browser native `new FormData(form)` và bỏ hoàn toàn header `Content-Type` thủ công.

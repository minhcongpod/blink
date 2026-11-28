# Đưa Blink lên Firebase Hosting

## Lần đầu
1. Cài Firebase CLI: `npm i -g firebase-tools`
2. Đăng nhập: `firebase login`
3. Project đã được gán sẵn trong `.firebaserc`: `blink-karaoke-demo`.
   Hoặc chạy `firebase use --add` để chọn project.
4. Cài thư viện: `npm install`

## Mỗi lần cập nhật
```
npm run deploy
```
(lệnh này chạy `vite build` rồi `firebase deploy --only hosting`, thư mục đưa lên là `dist/`).

Sau khi deploy, Firebase in ra link dạng `https://<project-id>.web.app`.

## Lưu ra màn hình chính
- **iPhone (Safari):** mở link → nút Chia sẻ → "Thêm vào MH chính".
- **Android (Chrome):** mở link → menu ⋮ → "Cài đặt ứng dụng" / "Thêm vào màn hình chính".

App mở ở chế độ toàn màn hình (standalone, khoá dọc), có icon Blink và hoạt động offline cho phần giao diện đã tải.

## Ghi chú kỹ thuật
- `public/manifest.webmanifest`: tên, icon 192/512 (any + maskable), `display: standalone`, `orientation: portrait`, màu nền/theme `#ffffff`.
- `public/sw.js`: service worker. Điều hướng ưu tiên mạng, mất mạng thì dùng `index.html` đã cache để không bị trắng trang; file trong `assets/` (có hash) cache lâu dài.
- `firebase.json`: rewrite mọi đường dẫn về `index.html`, `assets/` cache 1 năm (immutable), `index.html`, `sw.js` và manifest luôn `no-cache` để bản mới được nhận ngay.
- Safe area: biến CSS `--sat` / `--sab` trong `src/index.css`. Trên điện thoại (`html.device`) chúng lấy `env(safe-area-inset-top/bottom)`, trên desktop giữ khoảng của thanh trạng thái iOS trong Figma.

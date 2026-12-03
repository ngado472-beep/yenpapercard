# Hướng dẫn chạy website YÊN Paper & Card trên MacBook

## 1. Yêu cầu hệ thống
- macOS (Apple Silicon M1/M2/M3/M4 hoặc Intel)
- Đã tích hợp sẵn runtime **Node.js v22 LTS** cục bộ tại `.tools/node` (không cần cài thêm nếu chạy trực tiếp trên máy này), hoặc cài Node.js v20+ từ https://nodejs.org / `brew install node`.

## 2. Cách chạy nhanh nhất (1 bước)
Mở Terminal tại thư mục dự án `/Users/mac/Downloads/yenpapercard` và chạy:

```bash
./start-mac.command
```

Hoặc nhấp đúp trực tiếp vào file `start-mac.command` trong Finder. Trình duyệt sẽ tự động mở tại **http://localhost:3001**.

## 3. Chạy ở chế độ lập trình (Development Mode)
Nếu muốn vừa sửa code vừa xem thay đổi trực tiếp (Hot Reload):

```bash
export PATH="$(pwd)/.tools/node/bin:$PATH"
npm install
npm run dev
```

- Giao diện React (Vite): `http://localhost:5173`
- Máy chủ API & SQLite: `http://localhost:3001`

## 4. Chạy bản đóng gói Production thủ công

```bash
export PATH="$(pwd)/.tools/node/bin:$PATH"
npm run build
npm start
```

Truy cập `http://localhost:3001`.

## 5. Tài khoản mẫu để thuyết trình & kiểm thử phân quyền
Cơ sở dữ liệu SQLite (`data/yen.sqlite`) được tự động khởi tạo ở lần chạy đầu tiên (có thể đặt lại biến môi trường trong file `.env` dựa trên `.env.example`):

- **Tài khoản Quản trị doanh nghiệp (Admin — xem Dashboard Tài chính & Đối tác B2B tại `/admin`):**
  - Email: `admin@yenpapercard.vn`
  - Mật khẩu mặc định: `YenAdmin@2026`
- **Tài khoản Chủ tiệc mẫu (Host — quản lý Sự kiện 3 giai đoạn tại `/dashboard`):**
  - Email: `minhanh.hoangnam@yenpapercard.vn`
  - Mật khẩu mặc định: `YenHost@2026`
- **Thiệp mời khách hàng cá nhân hóa mẫu (không cần đăng nhập):**
  - Link mẫu: `http://localhost:3001/invite/minh-anh-hoang-nam/ma-hn-01`
  - Link chung: `http://localhost:3001/invite/minh-anh-hoang-nam`

## 6. Ghi chú về bảo mật & tích hợp
- **Zalo ZNS / SMS:** Giao diện nhắc lịch Pre-Check ghi rõ trạng thái *Chưa tích hợp API thực tế (Demo)* và không giả lập đã gửi tin nhắn thật.
- **Bảo mật dữ liệu:** Danh sách khách mời và Sổ tay tiền mừng được kiểm tra quyền sở hữu phía máy chủ (`server/routes/events.js`), không công khai trên các trang khách mời.
- **Hợp tác B2B:** Tỷ lệ chia sẻ doanh thu hiển thị theo thỏa thuận riêng, không tự đặt phần trăm cố định.

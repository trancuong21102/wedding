# Travel Memory Backend

Dự án Backend quản lý địa điểm du lịch và album ảnh, được xây dựng bằng Node.js, Express.js và Sequelize (MySQL).

## Yêu cầu hệ thống
- Node.js (v14 trở lên)
- MySQL (XAMPP / phpMyAdmin)

## 1. Cài đặt và cấu hình

**Bước 1: Clone project hoặc giải nén source code**

**Bước 2: Cài đặt thư viện (dependencies)**
```bash
npm install
```

**Bước 3: Cấu hình Database**
- Mở XAMPP, bật Apache và MySQL.
- Mở phpMyAdmin (http://localhost/phpmyadmin) và tạo một database trống mang tên `travel_memory_db`.
- (Tùy chọn: Sequelize sẽ tự động tạo các bảng khi chạy server nhờ vào lệnh `sequelize.sync()`).

**Bước 4: Cấu hình biến môi trường (.env)**
- Copy file `.env.example` thành file `.env` (nếu chưa có):
```bash
cp .env.example .env
```
- Cập nhật thông tin trong file `.env` nếu cần (như mật khẩu MySQL, PORT, JWT_SECRET).

## 2. Chạy dự án

Chạy ở môi trường Development:
```bash
npm run dev
```

Server sẽ khởi động tại: `http://localhost:5000`

## 3. Danh sách API Endpoints

### Authentication
- `POST /api/auth/register`: Đăng ký tài khoản
- `POST /api/auth/login`: Đăng nhập

### Users
- `GET /api/users/me`: Lấy thông tin user hiện tại (Yêu cầu Token)

### Travel Places
- `GET /api/places`: Lấy danh sách địa điểm (Hỗ trợ phân trang: `?page=1&limit=10` và tìm kiếm: `?search=xyz&province=abc`)
- `GET /api/places/:id`: Xem chi tiết địa điểm (kèm danh sách hình ảnh)
- `POST /api/places`: Thêm địa điểm mới (Yêu cầu Token)
- `PUT /api/places/:id`: Cập nhật địa điểm (Yêu cầu Token)
- `DELETE /api/places/:id`: Xóa địa điểm (Yêu cầu Token)
- `POST /api/places/:id/cover`: Upload/đổi ảnh đại diện cho địa điểm (Yêu cầu Token, form-data: `cover_image`)

### Images Album
- `GET /api/places/:placeId/images`: Lấy danh sách ảnh của một địa điểm
- `POST /api/places/:placeId/images`: Upload nhiều ảnh vào album (Yêu cầu Token, form-data: `images` - tối đa 10 file)
- `PUT /api/place-images/:imageId`: Sửa thông tin ảnh (title, description, sort_order) (Yêu cầu Token)
- `DELETE /api/place-images/:imageId`: Xóa 1 ảnh (Yêu cầu Token)
- `DELETE /api/places/:placeId/images`: Xóa toàn bộ ảnh của 1 địa điểm (Yêu cầu Token)

## 4. Ví dụ Request Body

### Đăng ký (Register)
**POST /api/auth/register**
```json
{
  "name": "Admin Tran",
  "email": "admin@example.com",
  "password": "password123"
}
```

### Đăng nhập (Login)
**POST /api/auth/login**
```json
{
  "email": "admin@example.com",
  "password": "password123"
}
```

### Thêm địa điểm (Create Place)
**POST /api/places** (Gắn Header: `Authorization: Bearer <token>`)
```json
{
  "name": "Vịnh Hạ Long",
  "province": "Quảng Ninh",
  "district": "Hạ Long",
  "address": "Phường Bãi Cháy",
  "description": "Kỳ quan thiên nhiên thế giới",
  "content": "<p>Nội dung chi tiết ở đây</p>",
  "status": "active"
}
```

### Upload nhiều ảnh vào album
**POST /api/places/:placeId/images**
- Gắn Header: `Authorization: Bearer <token>`
- Body: `form-data`
- Key: `images` (chọn kiểu File, chọn nhiều file ảnh jpg/png)

## 5. Tính năng Wedding Memories
Hệ thống cũng đã được nâng cấp với toàn bộ tính năng **Wedding Memories**:
- Quản lý API Dashboard cho Wedding Setting, Hero Banners, Love Stories, Wedding Events, QR Codes, Albums, Guest Messages, RSVP.
- Tính năng Wedding Schedule (Lịch cưới) có tích hợp Gửi Email Nhắc Lịch tự động (Node-Cron).

### 5.1. Cấu hình Email Nhắc Lịch
Vui lòng điền thông tin SMTP Gmail vào file `.env` (Sử dụng [App Password của Google](https://support.google.com/mail/answer/185833?hl=en)):
```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
MAIL_FROM_NAME="Wedding Memories"
MAIL_FROM_EMAIL=your_email@gmail.com
REMINDER_CRON_TIME="0 8 * * *" # Mặc định chạy lúc 08:00 sáng mỗi ngày
```
Cron job sẽ tự động khởi động cùng Server và quét những sự kiện cần nhắc.
Để gửi email thử (Test), gọi API:
**POST /api/dashboard/schedule-events/:id/send-test-reminder**

### 5.2. Chú ý về Prisma Migration
Hệ thống hiện tại sử dụng **Prisma ORM**.
Thay vì dùng `sequelize.sync()`, nếu cần thiết lập lại DB, hãy dùng:
```bash
yarn prisma generate
yarn prisma db push
```

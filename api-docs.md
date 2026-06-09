# Tài liệu API - Travel Memory Backend

Base URL: `http://localhost:5000`

Tất cả các API yêu cầu đăng nhập cần có Header:
`Authorization: Bearer <your_jwt_token>`

---

## 1. Authentication

### 1.1. Đăng ký tài khoản
- **Endpoint:** `/api/auth/register`
- **Method:** `POST`
- **Headers:** `Content-Type: application/json`

**Body:**
```json
{
  "name": "Nguyen Van A",
  "email": "nguyenvana@example.com",
  "password": "password123"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Đăng ký thành công",
  "data": {
    "id": 1,
    "name": "Nguyen Van A",
    "email": "nguyenvana@example.com",
    "role": "user",
    "token": "eyJhbGciOiJIUzI1NiIsInR..."
  }
}
```

### 1.2. Đăng nhập
- **Endpoint:** `/api/auth/login`
- **Method:** `POST`
- **Headers:** `Content-Type: application/json`

**Body:**
```json
{
  "email": "nguyenvana@example.com",
  "password": "password123"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Đăng nhập thành công",
  "data": {
    "id": 1,
    "name": "Nguyen Van A",
    "email": "nguyenvana@example.com",
    "role": "user",
    "token": "eyJhbGciOiJIUzI1NiIsInR..."
  }
}
```

---

## 2. Users

### 2.1. Lấy thông tin user hiện tại
- **Endpoint:** `/api/users/me`
- **Method:** `GET`
- **Headers:** `Authorization: Bearer <token>`

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Thành công",
  "data": {
    "id": 1,
    "name": "Nguyen Van A",
    "email": "nguyenvana@example.com",
    "role": "user",
    "createdAt": "2023-10-01T12:00:00.000Z",
    "updatedAt": "2023-10-01T12:00:00.000Z"
  }
}
```

---

## 3. Travel Places

### 3.1. Lấy danh sách địa điểm (có phân trang & tìm kiếm)
- **Endpoint:** `/api/places`
- **Method:** `GET`
- **Query Parameters (tùy chọn):** 
  - `page`: Số trang (mặc định 1)
  - `limit`: Số lượng item mỗi trang (mặc định 10)
  - `search`: Tìm theo tên
  - `province`: Tìm theo tỉnh thành

**Ví dụ:** `/api/places?page=1&limit=5&search=Hạ Long&province=Quảng Ninh`

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Thành công",
  "data": {
    "total": 1,
    "page": 1,
    "totalPages": 1,
    "places": [
      {
        "id": 1,
        "name": "Vịnh Hạ Long",
        "slug": "vinh-ha-long",
        "province": "Quảng Ninh",
        "district": "Hạ Long",
        "address": "Phường Bãi Cháy",
        "description": "Kỳ quan thiên nhiên thế giới",
        "content": "<p>Nội dung chi tiết...</p>",
        "cover_image": "http://localhost:5000/uploads/places/cover-123.jpg",
        "status": "active",
        "created_by": 1,
        "createdAt": "2023-10-01T12:00:00.000Z",
        "updatedAt": "2023-10-01T12:00:00.000Z"
      }
    ]
  }
}
```

### 3.2. Lấy chi tiết địa điểm (bao gồm cả album ảnh)
- **Endpoint:** `/api/places/:id`
- **Method:** `GET`

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Thành công",
  "data": {
    "id": 1,
    "name": "Vịnh Hạ Long",
    "slug": "vinh-ha-long",
    // ... các trường khác
    "images": [
      {
        "id": 1,
        "place_id": 1,
        "image_url": "http://localhost:5000/uploads/places/img-1.jpg",
        "title": "Ảnh 1",
        "description": "Góc chụp từ trên cao",
        "sort_order": 0
      }
    ]
  }
}
```

### 3.3. Thêm địa điểm mới
- **Endpoint:** `/api/places`
- **Method:** `POST`
- **Headers:** 
  - `Authorization: Bearer <token>`
  - `Content-Type: application/json`

**Body:**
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

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Thêm địa điểm thành công",
  "data": { ... }
}
```

### 3.4. Cập nhật địa điểm
- **Endpoint:** `/api/places/:id`
- **Method:** `PUT`
- **Headers:** 
  - `Authorization: Bearer <token>`
  - `Content-Type: application/json`

**Body:**
```json
{
  "name": "Vịnh Hạ Long Update",
  "description": "Mô tả mới"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Cập nhật địa điểm thành công",
  "data": { ... }
}
```

### 3.5. Xóa địa điểm
- **Endpoint:** `/api/places/:id`
- **Method:** `DELETE`
- **Headers:** `Authorization: Bearer <token>`

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Xóa địa điểm thành công"
}
```

### 3.6. Upload ảnh đại diện cho địa điểm (Cover Image)
- **Endpoint:** `/api/places/:id/cover`
- **Method:** `POST`
- **Headers:** `Authorization: Bearer <token>`

**Body (Form-Data):**
- Key: `cover_image` (Kiểu: File) -> Chọn 1 file ảnh (jpg/png)

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Upload ảnh đại diện thành công",
  "data": { ... }
}
```

---

## 4. Place Images (Album Ảnh)

### 4.1. Lấy danh sách ảnh của địa điểm
- **Endpoint:** `/api/places/:placeId/images`
- **Method:** `GET`

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Thành công",
  "data": [
    {
      "id": 1,
      "place_id": 1,
      "image_url": "http://localhost:5000/uploads/places/img-1.jpg",
      "sort_order": 0
    }
  ]
}
```

### 4.2. Upload nhiều ảnh vào album
- **Endpoint:** `/api/places/:placeId/images`
- **Method:** `POST`
- **Headers:** `Authorization: Bearer <token>`

**Body (Form-Data):**
- Key: `images` (Kiểu: File) -> Chọn nhiều file ảnh (tối đa 10)

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Upload danh sách ảnh thành công",
  "data": [ ... ]
}
```

### 4.3. Cập nhật thông tin ảnh (Title, Description, Sắp xếp)
- **Endpoint:** `/api/place-images/:imageId`
- **Method:** `PUT`
- **Headers:** 
  - `Authorization: Bearer <token>`
  - `Content-Type: application/json`

**Body:**
```json
{
  "title": "Cảnh biển 1",
  "description": "Buổi sáng đẹp trời",
  "sort_order": 2
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Cập nhật thông tin ảnh thành công",
  "data": { ... }
}
```

### 4.4. Xóa một ảnh khỏi album
- **Endpoint:** `/api/place-images/:imageId`
- **Method:** `DELETE`
- **Headers:** `Authorization: Bearer <token>`

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Xóa ảnh thành công"
}
```

### 4.5. Xóa toàn bộ ảnh của một địa điểm
- **Endpoint:** `/api/places/:placeId/images`
- **Method:** `DELETE`
- **Headers:** `Authorization: Bearer <token>`

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Xóa toàn bộ ảnh của địa điểm thành công"
}
```

---
## Lỗi chuẩn (Error Response)
Khi gọi API thất bại hoặc có lỗi (VD: không truyền đủ field, sai định dạng file, file quá nặng, JWT Token hết hạn...), bạn sẽ luôn nhận được:

```json
{
  "success": false,
  "message": "Mô tả lỗi cụ thể từ Server"
}
```

---

## 5. Wedding Dashboard APIs (Yêu cầu JWT Token)

> **TẤT CẢ các API trong phần này đều yêu cầu Header:** `Authorization: Bearer <your_jwt_token>`

### 5.1. Thống kê tổng quan (Summary)
- **Endpoint:** `/api/dashboard/summary`
- **Method:** `GET`
- **Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "weddingDate": "2026-08-19T00:00:00.000Z",
    "daysUntilWedding": 245,
    "totalRSVP": 120,
    "attendingGuests": 90,
    "notAttendingGuests": 5,
    "maybeGuests": 10,
    "totalGuestMessages": 50,
    "pendingGuestMessages": 12,
    "totalAlbums": 4,
    "totalScheduleEvents": 20,
    "pendingScheduleEvents": 15,
    "doneScheduleEvents": 5,
    "upcomingEvents": [
      {
        "id": 1,
        "title": "Thử váy cưới",
        "event_date": "2026-08-19T00:00:00.000Z"
      }
    ]
  }
}
```

### 5.2. Quản lý Lịch Cưới (Schedule Events)

**A. Lấy danh sách lịch trình**
- **Endpoint:** `/api/dashboard/schedule-events`
- **Method:** `GET`
- **Query Params (tùy chọn):** `?month=8&year=2026&status=pending&event_type=task`

**B. Thêm sự kiện lịch cưới**
- **Endpoint:** `/api/dashboard/schedule-events`
- **Method:** `POST`
- **Body:**
```json
{
  "title": "Thử váy cưới",
  "description": "Thử váy tại Studio ABC",
  "event_date": "2026-08-19",
  "start_time": "09:00",
  "end_time": "11:00",
  "location": "Quận 1, TP.HCM",
  "event_type": "dress",
  "priority": "high",
  "reminder_enabled": true,
  "reminder_before_days": 1,
  "reminder_email": "nguyenvana@example.com"
}
```

**C. Đánh dấu hoàn thành / Hủy**
- **Endpoint:** `/api/dashboard/schedule-events/:id/done` (hoặc `/cancel`)
- **Method:** `PATCH`

**D. Gửi thử email nhắc lịch thủ công (Test Email)**
- **Endpoint:** `/api/dashboard/schedule-events/:id/send-test-reminder`
- **Method:** `POST`
- **Response:**
```json
{
  "success": true,
  "message": "Test email sent successfully to nguyenvana@example.com"
}
```

### 5.3. Các API Quản lý nội dung khác (Tương tự format CRUD chuẩn)
- **Wedding Setting:** `GET`, `PUT` `/api/dashboard/wedding-setting`
- **Hero Banners:** `GET`, `POST` (upload image), `DELETE` `/api/dashboard/hero-banners`
- **Love Stories:** `GET`, `POST` (upload image), `DELETE` `/api/dashboard/love-stories`
- **Wedding Events:** `GET`, `POST`, `DELETE` `/api/dashboard/wedding-events`
- **QR Codes:** `GET`, `POST` (generate/upload), `DELETE` `/api/dashboard/qr-codes`
- **Albums:** `GET`, `POST`, `DELETE` `/api/dashboard/albums`
- **RSVP:** `GET` `/api/dashboard/rsvps`
- **Guest Messages:** 
  - `GET` `/api/dashboard/guest-messages`
  - `PATCH` `/api/dashboard/guest-messages/:id/approve`

---

## 6. Wedding Public APIs (KHÔNG yêu cầu Token)

### 6.1. Lấy toàn bộ dữ liệu Landing Page theo `slug`
- **Endpoint:** `/api/public/site/:slug`
- **Method:** `GET`
- **Mô tả:** Trả về toàn bộ Banner, Lovestory, Event, QR, Album, RSVP và Message đã được duyệt.

### 6.2. Gửi xác nhận tham dự (RSVP)
- **Endpoint:** `/api/public/site/:slug/rsvps`
- **Method:** `POST`
- **Body:**
```json
{
  "name": "Trần Thị B",
  "phone": "0901234567",
  "email": "tranthib@example.com",
  "status": "attending",
  "guests": 2,
  "note": "Xin chúc mừng 2 bạn"
}
```

### 6.3. Gửi Lời chúc (Guest Message)
- **Endpoint:** `/api/public/site/:slug/guest-messages`
- **Method:** `POST`
- **Body:**
```json
{
  "sender_name": "Bạn cũ Đại Học",
  "message": "Chúc hai bạn trăm năm hạnh phúc nhé!"
}
```

# Hướng dẫn cấu hình Email cho hệ thống EduGen

## Yêu cầu
- **Email thật**: Cần một email thật (Gmail, Outlook, hoặc email server khác) để gửi email OTP
- **App Password**: Với Gmail, cần tạo App Password (không dùng mật khẩu thường)

## Cấu hình Gmail

### Bước 1: Bật 2-Step Verification
1. Vào [Google Account Security](https://myaccount.google.com/security)
2. Bật **2-Step Verification** nếu chưa bật

### Bước 2: Tạo App Password
1. Vào [App Passwords](https://myaccount.google.com/apppasswords)
2. Chọn **Mail** và **Other (Custom name)**
3. Nhập tên: `EduGen System`
4. Click **Generate**
5. Copy mã 16 ký tự (không có khoảng trắng): `xxxxxxxxxxxxxxxx`

### Bước 3: Cập nhật file `.env`
```env
# Mail
SPRING_MAIL_HOST=smtp.gmail.com
SPRING_MAIL_PORT=587
SPRING_MAIL_USERNAME=your-email@gmail.com
SPRING_MAIL_PASSWORD=xxxxxxxxxxxxxxxx  # App Password (16 ký tự, không có khoảng trắng)
SPRING_MAIL_SMTP_AUTH=true
SPRING_MAIL_SMTP_STARTTLS_ENABLE=true
SPRING_MAIL_DEBUG=true
```

## Cấu hình Email FPT (kietntse182389@fpt.edu.vn)

Nếu dùng email FPT, cần cấu hình SMTP của FPT:

```env
# Mail - FPT Email
SPRING_MAIL_HOST=smtp.office365.com  # Hoặc smtp.fpt.edu.vn (kiểm tra với IT FPT)
SPRING_MAIL_PORT=587
SPRING_MAIL_USERNAME=kietntse182389@fpt.edu.vn
SPRING_MAIL_PASSWORD=your-password  # Mật khẩu email FPT
SPRING_MAIL_SMTP_AUTH=true
SPRING_MAIL_SMTP_STARTTLS_ENABLE=true
SPRING_MAIL_DEBUG=true
```

**Lưu ý**: Email FPT có thể cần cấu hình SMTP server khác. Vui lòng liên hệ IT FPT để biết thông tin SMTP chính xác.

## Cấu hình Email khác (Outlook, Yahoo, etc.)

### Outlook/Office 365
```env
SPRING_MAIL_HOST=smtp.office365.com
SPRING_MAIL_PORT=587
SPRING_MAIL_USERNAME=your-email@outlook.com
SPRING_MAIL_PASSWORD=your-password
SPRING_MAIL_SMTP_AUTH=true
SPRING_MAIL_SMTP_STARTTLS_ENABLE=true
```

### Yahoo
```env
SPRING_MAIL_HOST=smtp.mail.yahoo.com
SPRING_MAIL_PORT=587
SPRING_MAIL_USERNAME=your-email@yahoo.com
SPRING_MAIL_PASSWORD=your-app-password  # Cần tạo App Password
SPRING_MAIL_SMTP_AUTH=true
SPRING_MAIL_SMTP_STARTTLS_ENABLE=true
```

## Kiểm tra cấu hình

1. Khởi động lại backend
2. Test chức năng "Quên mật khẩu"
3. Kiểm tra log trong console:
   - Nếu thành công: `OTP email sent successfully from ... to: ...`
   - Nếu thất bại: `Failed to send OTP email` và OTP sẽ được log trong console

## Troubleshooting

### Lỗi: "Authentication failed"
- **Gmail**: Đảm bảo đã dùng App Password (16 ký tự), không phải mật khẩu thường
- **Email khác**: Kiểm tra mật khẩu và username đúng

### Lỗi: "Connection timeout"
- Kiểm tra firewall/network
- Kiểm tra SMTP host và port đúng

### Lỗi: "Could not connect to SMTP host"
- Kiểm tra `SPRING_MAIL_HOST` đúng
- Kiểm tra port (587 cho TLS, 465 cho SSL)

### OTP không được gửi nhưng không có lỗi
- Kiểm tra spam folder
- Kiểm tra log với `SPRING_MAIL_DEBUG=true` để xem chi tiết

## Development Mode

Nếu email không được cấu hình hoặc gửi thất bại, OTP sẽ được log trong console:
```
WARN: OTP for user@example.com: 123456 (Development mode - email sending failed)
```

Bạn có thể copy OTP từ log để test.


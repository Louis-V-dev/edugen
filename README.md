"# EduGen" 

## Github

### Commit messages

**✅ ĐÚNG:**

- `[FEAT] Thêm API đăng ký user mới`
- `[FIX] Sửa lỗi validation email`
- `[UPDATE] Cập nhật UI trang đặt vé`
- `[REFACTOR] Tách component BookingForm`
- `[TEST] Thêm unit test cho AuthService`

**❌ SAI:**

- `update`
- `fix bug`
- `test`
- `done`
- `abc`

## Khi nào cần help?

Hỏi team khi:
- Không biết code cái gì.
- Gặp lỗi mà Google không ra.
- Không hiểu requirements.


# 1. Backend (Spring Boot)

## Quy tắc chung

- Xóa các **log debug tạm thời** (chỉ sử dụng khi cần theo dõi luồng xử lý code để fix lỗi).  
- Xóa các **thư viện / dòng code không xài tới**.  
- Sử dụng **comment** để giải thích những logic code phức tạp (hạn chế comment quá nhiều và chung chung gây rối cho dev khác).

---

## Cấu trúc folder của dự án

### Sơ đồ

```
src
└── main
    ├── java
    │   └── com.example.project
    │       ├── config          // Cấu hình (Security, Database, etc.)
    │       ├── controller      // Các REST API endpoints
    │       ├── service         // Business logic
    │       ├── repository      // Data access layer (JPA)
    │       ├── model           // Entity classes
    │       ├── dto             // Data Transfer Objects
    │       ├── exception       // Xử lý ngoại lệ tùy chỉnh
    │       └── util            // Các tiện ích chung
    └── resources
        └── application.properties  // Cấu hình ứng dụng
```

### Giải thích kiến trúc

- **Model**: Đại diện dữ liệu (Entities với JPA annotations như `@Entity`, `@Id`).  
- **Controller**: Xử lý HTTP requests (`@RestController`, `@Controller`), gọi `service`.  
- **Service Layer**: Chứa business logic (`@Service`), xử lý các quy tắc nghiệp vụ.  
- **Repository Layer**: Truy cập dữ liệu (`@Repository`), mở rộng `JpaRepository` cho CRUD operations.  
- **Dependency Injection**: Sử dụng `@Autowired` hoặc **constructor injection** để liên kết các lớp (tránh high coupling).

---

## Quy tắc đặt tên

- Tên biến, class, phương thức phải **có nghĩa rõ ràng**, dễ hiểu.  

### 1. Class
- **UpperCamelCase**
- Ví dụ: `UserController`, `OrderService`

### 2. Method
- **lowerCamelCase**
- Tên phương thức là **động từ**, biểu thị hành vi.  
- Ví dụ: `findUserById`, `createOrder`

### 3. Parameter
- **lowerCamelCase**, ngắn gọn, rõ nghĩa, tránh viết tắt khó hiểu.  
- Ví dụ: `userId`, `orderStatus`

> ⚠️ **Lưu ý:**  
> Không sử dụng **động từ** khi đặt tên biến.  
> Ví dụ sai: `getUserId = userSQL.getUserId(userId);`

### 4. Constant
- **UPPER_SNAKE_CASE**, viết hoa toàn bộ, cách từ bằng dấu `_`.  
- Dùng cho giá trị hardcode hoặc `Enum`.  
- Ví dụ:  
  ```java
  final String JWT_SECRET = "secret";
  ```

> ❌ Tránh đặt tên mơ hồ: `getData`, `saveTemporalData`.

---

## Quy tắc cho Interface (Service Layer)

- Service được định nghĩa dưới dạng **Interface**.  
- Tên Interface dùng **UpperCamelCase**, có hậu tố **Service**.  
- Interface mô tả hành vi, **không chứa logic thực thi**.  
- Các class giao tiếp với nhau **phải thông qua Interface**.

Ví dụ:

```java
public interface UserService {
    User findUserById(Long id);
    List<User> getAllUsers();
}
```

---

## Quy tắc đặt tên Endpoint

- Tên API **phải rõ ràng**, **không chứa động từ trong URL**, vì HTTP Method đã thể hiện hành động.  
- Sử dụng **Transaction** trong hàm CRUD để tránh lỗi xung đột (crash app hoặc trả sai data).  
- Tất cả RESTful API **bắt đầu bằng `/api`** để phân biệt với route frontend.

### HTTP Method Convention

| Method  | Mục đích | Ví dụ |
|----------|-----------|-------|
| **GET** | Lấy dữ liệu (không thay đổi trạng thái) | `/api/users` |
| **POST** | Tạo mới resource | `/api/users` |
| **PUT** | Cập nhật toàn bộ resource | `/api/users/{id}` |
| **PATCH** | Cập nhật một phần resource | `/api/users/{id}` |
| **DELETE** | Xóa resource | `/api/users/{id}` |

### Ví dụ cụ thể

```
GET     /api/users               # Lấy danh sách user
GET     /api/users/{id}          # Lấy chi tiết user theo id
GET     /api/movies/{id}/review  # Lấy danh sách review của một movie
POST    /api/movies/{id}/review  # Thêm review cho movie
POST    /api/users               # Tạo mới user
PUT     /api/users/{id}          # Cập nhật toàn bộ user
PATCH   /api/users/{id}          # Cập nhật một phần user
DELETE  /api/users/{id}          # Xóa user
```

---

## Quy tắc Response

- Trả về **HTTP status code** chính xác:

| Code | Trạng thái | Ý nghĩa |
|------|-------------|----------|
| **200 OK** | Thành công |
| **201 Created** | Tạo mới thành công |
| **204 No Content** | Xóa thành công, không có dữ liệu trả về |
| **400 Bad Request** | Request sai định dạng |
| **401 Unauthorized** | Chưa xác thực |
| **403 Forbidden** | Không có quyền truy cập |
| **404 Not Found** | Không tìm thấy resource |
| **500 Internal Server Error** | Lỗi server |

---

### Ví dụ Response API

```java
public class ResponseAPI<T> {
    long code = HttpStatus.OK.value();
    String message;
    T data;
}
```


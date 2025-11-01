# 🔧 HƯỚNG DẪN XỬ LÝ LỖI KHI CHẠY BACKEND

## ✅ ĐÃ SỬA

### 1. **Lỗi SecurityConfig - Private Bean Method**
**Vấn đề:** Method `passwordEncoder()` có modifier `private` nhưng được đánh dấu `@Bean`  
**Lỗi:** Spring không thể tạo bean từ private method  
**Đã sửa:** Đổi `private static` → `public static`

```java
// TRƯỚC (SAI):
@Bean
private static PasswordEncoder passwordEncoder() { ... }

// SAU (ĐÚNG):
@Bean
public static PasswordEncoder passwordEncoder() { ... }
```

---

## ⚠️ CÁC VẤN ĐỀ CÓ THỂ XẢY RA

### 1. **Database Connection Error**

**Triệu chứng:**
```
org.postgresql.util.PSQLException: Connection refused
hoặc
java.net.ConnectException: Connection refused: connect
```

**Nguyên nhân:**
- PostgreSQL chưa được cài đặt hoặc chưa chạy
- Database chưa được tạo
- Sai thông tin kết nối (host, port, username, password)

**Cách xử lý:**

#### Cách 1: Cài đặt và chạy PostgreSQL
```bash
# Windows (nếu chưa cài):
# Download từ: https://www.postgresql.org/download/windows/

# Sau khi cài, tạo database:
psql -U postgres
CREATE DATABASE edugen_db;
\q
```

#### Cách 2: Sử dụng Docker
```bash
# Chạy PostgreSQL bằng Docker
docker run --name postgres-edugen \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=edugen_db \
  -p 5432:5432 \
  -d postgres:latest
```

#### Cách 3: Kiểm tra cấu hình
Kiểm tra file `application-dev.yml`:
```yaml
spring:
  datasource:
    url: jdbc:postgresql://localhost:5432/edugen_db
    username: postgres
    password: postgres  # Đổi nếu khác
```

#### Cách 4: Tạm thời dùng H2 (Memory Database) cho testing
Trong `pom.xml` thêm dependency:
```xml
<dependency>
    <groupId>com.h2database</groupId>
    <artifactId>h2</artifactId>
    <scope>runtime</scope>
</dependency>
```

Trong `application-dev.yml`:
```yaml
spring:
  datasource:
    url: jdbc:h2:mem:testdb
    driver-class-name: org.h2.Driver
```

---

### 2. **Port Already in Use**

**Triệu chứng:**
```
Web server failed to start. Port 8080 was already in use.
```

**Cách xử lý:**

#### Cách 1: Tìm và kill process đang dùng port 8080
```powershell
# Windows PowerShell:
netstat -ano | findstr :8080
taskkill /PID <PID_NUMBER> /F
```

#### Cách 2: Đổi port
Trong `application-dev.yml`:
```yaml
server:
  port: 8081  # Đổi sang port khác
```

---

### 3. **JWT Secret Key Error**

**Triệu chứng:**
```
JWTInitializationException: Failed to initialize JWT
```

**Cách xử lý:**
Đảm bảo trong `application-dev.yml` có:
```yaml
spring:
  jwt:
    key-secret: your-secret-key-change-in-production
    key-expiration-ms: 86400000
```

Hoặc set biến môi trường:
```bash
# Windows:
set SPRING_JWT_SECRET_KEY=your-very-secret-key-here
```

---

### 4. **Missing Bean Dependencies**

**Triệu chứng:**
```
No qualifying bean of type 'X' available
```

**Cách xử lý:**
- Kiểm tra các class có `@Component`, `@Service`, `@Repository`
- Đảm bảo `@Bean` methods là `public` hoặc `public static`
- Kiểm tra package scanning: `@SpringBootApplication` phải scan được tất cả packages

---

### 5. **Entity/Table Not Found**

**Triệu chứng:**
```
relation "questions" does not exist
```

**Cách xử lý:**
1. Kiểm tra `ddl-auto` trong `application-dev.yml`:
```yaml
spring:
  jpa:
    hibernate:
      ddl-auto: update  # Tự động tạo/update tables
```

2. Nếu muốn tạo từ đầu:
```yaml
ddl-auto: create  # Xóa và tạo lại (CẨN THẬN: Mất dữ liệu!)
```

3. Hoặc sử dụng migration tool (Flyway, Liquibase)

---

### 6. **Validation Error**

**Triệu chứng:**
```
javax.validation.ConstraintViolationException
```

**Cách xử lý:**
- Kiểm tra các DTO có `@Valid` annotation
- Đảm bảo request body đúng format
- Xem chi tiết lỗi trong response để biết field nào invalid

---

## 🔍 CÁCH DEBUG

### 1. **Bật SQL Logging**
Trong `application-dev.yml`:
```yaml
spring:
  jpa:
    show-sql: true  # Hiển thị SQL queries
    properties:
      hibernate:
        format_sql: true  # Format SQL đẹp hơn
```

### 2. **Bật Debug Mode**
Thêm vào `application.yml`:
```yaml
logging:
  level:
    root: INFO
    fpt.edugen_be: DEBUG  # Debug cho package của bạn
    org.springframework.security: DEBUG
```

### 3. **Kiểm tra Application Startup**
Xem log khi start để tìm lỗi:
```bash
./mvnw.cmd spring-boot:run
```

### 4. **Kiểm tra Health Endpoint** (nếu có)
```bash
curl http://localhost:8080/actuator/health
```

---

## 📝 CHECKLIST TRƯỚC KHI CHẠY

- [ ] PostgreSQL đã được cài và chạy
- [ ] Database `edugen_db` đã được tạo
- [ ] Port 8080 chưa bị chiếm dụng
- [ ] File `application-dev.yml` có cấu hình đúng
- [ ] Tất cả dependencies đã được download (`mvnw dependency:resolve`)
- [ ] Code compile thành công (`mvnw clean compile`)
- [ ] Không có lỗi syntax trong code

---

## 🚀 CÁC BƯỚC CHẠY ỨNG DỤNG

1. **Start PostgreSQL:**
```bash
# Windows Service hoặc
pg_ctl -D "C:\Program Files\PostgreSQL\15\data" start
```

2. **Tạo database (nếu chưa có):**
```bash
psql -U postgres
CREATE DATABASE edugen_db;
\q
```

3. **Chạy ứng dụng:**
```bash
cd EduGen_BE
./mvnw.cmd spring-boot:run
```

4. **Kiểm tra ứng dụng:**
```bash
# Mở browser:
http://localhost:8080/api/questions/levels

# Hoặc test với curl:
curl http://localhost:8080/api/questions/levels
```

---

## 📞 NẾU VẪN GẶP LỖI

1. **Copy toàn bộ error message** từ console
2. **Kiểm tra log files** (nếu có)
3. **Xem stack trace đầy đủ** để biết nguyên nhân chính xác
4. **Kiểm tra version của:**
   - Java (cần Java 21)
   - PostgreSQL (khuyến nghị >= 13)
   - Maven (theo project)

---

**Cập nhật:** 29/10/2025


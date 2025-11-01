# 🔧 Hướng dẫn sửa lỗi: Column 'deleted' does not exist

## Vấn đề
Lỗi: `ERROR: column a1_0.deleted does not exist` khi chạy Spring Boot application.

## Nguyên nhân
Entity `Account` có field `deleted` nhưng bảng `account` trong database chưa có cột này.

## ✅ Giải pháp

### Cách 1: Dùng Script tự động (Khuyến nghị)

#### Nếu dùng PostgreSQL local (cài đặt trực tiếp):
```bash
cd EduGen_BE
fix_deleted_column.bat
```

**Lưu ý:** Nếu gặp lỗi password authentication, hãy sửa password trong file `fix_deleted_column.bat` (dòng `set PGPASSWORD=...`)

#### Nếu dùng Docker:
```bash
cd EduGen_BE
fix_deleted_column_docker.bat
```

### Cách 2: Chạy SQL thủ công qua pgAdmin hoặc DBeaver

1. Mở pgAdmin hoặc DBeaver
2. Kết nối đến database `edugen_db`
3. Chạy SQL sau:

```sql
ALTER TABLE account 
ADD COLUMN IF NOT EXISTS deleted BOOLEAN NOT NULL DEFAULT FALSE;
```

Hoặc nếu PostgreSQL version < 9.5:

```sql
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 
        FROM information_schema.columns 
        WHERE table_name = 'account' 
        AND column_name = 'deleted'
    ) THEN
        ALTER TABLE account ADD COLUMN deleted BOOLEAN NOT NULL DEFAULT FALSE;
    END IF;
END $$;
```

### Cách 3: Chạy SQL qua Docker (nếu dùng Docker)

```bash
# Tìm container name
docker ps | findstr postgres

# Chạy SQL (thay CONTAINER_NAME bằng tên container thực tế)
docker exec -i CONTAINER_NAME psql -U postgres -d edugen_db -c "ALTER TABLE account ADD COLUMN IF NOT EXISTS deleted BOOLEAN NOT NULL DEFAULT FALSE;"
```

### Cách 4: Chạy SQL qua psql command line

```bash
# Kết nối đến database
psql -h localhost -U postgres -d edugen_db

# Sau đó chạy SQL:
ALTER TABLE account ADD COLUMN IF NOT EXISTS deleted BOOLEAN NOT NULL DEFAULT FALSE;

# Thoát
\q
```

### Cách 5: Tạm thời dùng ddl-auto: create-drop (⚠️ MẤT DỮ LIỆU)

**CẢNH BÁO:** Cách này sẽ xóa tất cả dữ liệu trong database!

1. Mở `application-dev.yml`
2. Đổi:
   ```yaml
   spring:
     jpa:
       hibernate:
         ddl-auto: create-drop  # Thay vì 'update'
   ```
3. Chạy app một lần để tạo lại schema
4. Đổi lại về `update` sau khi chạy xong

## ✅ Sau khi thêm cột thành công

1. Restart Spring Boot application
2. Lỗi sẽ biến mất và app sẽ chạy bình thường

## 🔍 Kiểm tra cột đã được thêm chưa

Chạy SQL sau để kiểm tra:

```sql
SELECT column_name, data_type, column_default 
FROM information_schema.columns 
WHERE table_name = 'account' AND column_name = 'deleted';
```

Nếu có kết quả trả về, nghĩa là cột đã được thêm thành công.

## ❓ Vẫn gặp lỗi?

1. Kiểm tra kết nối database có đúng không
2. Kiểm tra quyền của user có đủ để ALTER TABLE không
3. Kiểm tra xem bảng `account` có tồn tại không: `SELECT * FROM account LIMIT 1;`


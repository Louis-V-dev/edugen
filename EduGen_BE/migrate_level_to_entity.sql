-- Migration script: Chuyển từ LevelEnums sang Level entity
-- Chạy script này sau khi entity đã được cập nhật và Level table đã có dữ liệu

-- Bước 1: Đảm bảo Level table có dữ liệu
-- (Nếu chưa có, DataSample sẽ tự động tạo khi app chạy)

-- Bước 2: Thêm cột level_id vào bảng Questions (nếu chưa có)
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 
        FROM information_schema.columns 
        WHERE table_name = 'Questions' 
        AND column_name = 'level_id'
    ) THEN
        ALTER TABLE "Questions" ADD COLUMN level_id BIGINT;
        RAISE NOTICE 'Added level_id column to Questions table';
    ELSE
        RAISE NOTICE 'Column level_id already exists';
    END IF;
END $$;

-- Bước 3: Map các giá trị enum cũ sang Level entity
-- (Nếu có dữ liệu cũ với enum, cần map như sau)
-- Giả sử enum EASY -> "Nhận biết", MEDIUM -> "Thông hiểu", HARD -> "Vận dụng"
-- Cần cập nhật dựa trên dữ liệu thực tế trong Level table

-- Ví dụ mapping (cần kiểm tra ID thực tế trong Level table):
-- UPDATE "Questions" 
-- SET level_id = (SELECT level_id FROM level WHERE name = 'Nhận biết' LIMIT 1)
-- WHERE level = 'EASY';

-- UPDATE "Questions" 
-- SET level_id = (SELECT level_id FROM level WHERE name = 'Thông hiểu' LIMIT 1)
-- WHERE level = 'MEDIUM';

-- UPDATE "Questions" 
-- SET level_id = (SELECT level_id FROM level WHERE name = 'Vận dụng' LIMIT 1)
-- WHERE level = 'HARD';

-- Bước 4: Sau khi migrate xong, có thể xóa cột level cũ (enum)
-- ALTER TABLE "Questions" DROP COLUMN IF EXISTS level;

-- Lưu ý: Hibernate với ddl-auto: update sẽ tự động xử lý cột mới
-- Nhưng cần migrate dữ liệu cũ thủ công nếu có


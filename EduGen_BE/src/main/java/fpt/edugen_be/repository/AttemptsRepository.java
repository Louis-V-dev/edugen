package fpt.edugen_be.repository;

import fpt.edugen_be.entity.Attempts;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AttemptsRepository extends JpaRepository<Attempts, Long> {
    List<Attempts> findByUserId(Long userId);
    List<Attempts> findByExamId(Long examId);
    
    /**
     * Đếm số lần làm bài của một user cho một exam (không tính các attempt đã bị xóa)
     */
    long countByUserIdAndExamIdAndIsDeletedFalse(Long userId, Long examId);
    
    /**
     * Lấy danh sách attempts của một user cho một exam (không tính các attempt đã bị xóa)
     */
    List<Attempts> findByUserIdAndExamIdAndIsDeletedFalse(Long userId, Long examId);
}


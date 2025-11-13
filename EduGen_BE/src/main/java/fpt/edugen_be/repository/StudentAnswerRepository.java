package fpt.edugen_be.repository;

import fpt.edugen_be.entity.StudentAnswer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Repository
public interface StudentAnswerRepository extends JpaRepository<StudentAnswer, Long> {
    
    /**
     * Tìm câu trả lời của học sinh cho một câu hỏi trong một session
     */
    Optional<StudentAnswer> findByStudent_IdAndQuestionQuestionIdAndSessionIdAndIsDeletedFalse(
        Long studentId, 
        Long questionId, 
        String sessionId
    );
    
    /**
     * Lấy tất cả câu trả lời của học sinh trong một session
     */
    List<StudentAnswer> findByStudent_IdAndSessionIdAndIsDeletedFalse(
        Long studentId, 
        String sessionId
    );
    
    /**
     * Lấy tất cả câu trả lời của học sinh cho một đề thi
     */
    List<StudentAnswer> findByStudent_IdAndExamIdAndIsDeletedFalse(
        Long studentId, 
        Long examId
    );
    
    /**
     * Lấy tất cả câu trả lời của học sinh cho một attempt
     */
    List<StudentAnswer> findByStudent_IdAndAttemptIdAndIsDeletedFalse(
        Long studentId, 
        Long attemptId
    );
    
    /**
     * Tìm câu trả lời của học sinh cho một exam question trong một attempt
     */
    Optional<StudentAnswer> findByStudent_IdAndExamQuestionIdAndAttemptIdAndIsDeletedFalse(
        Long studentId,
        Long examQuestionId,
        Long attemptId
    );
    
    /**
     * Lấy tất cả câu trả lời của học sinh cho một exam question
     */
    List<StudentAnswer> findByStudent_IdAndExamQuestionIdAndIsDeletedFalse(
        Long studentId,
        Long examQuestionId
    );
    
    /**
     * Lấy tất cả câu trả lời của một attempt
     */
    List<StudentAnswer> findByAttemptIdAndIsDeletedFalse(Long attemptId);
    
    /**
     * Lấy tất cả câu trả lời của một học sinh (có thể filter theo exam, session)
     */
    @Query("SELECT sa FROM StudentAnswer sa WHERE sa.student.id = :studentId " +
           "AND sa.isDeleted = false " +
           "AND (:examId IS NULL OR sa.exam.id = :examId) " +
           "AND (:sessionId IS NULL OR sa.sessionId = :sessionId) " +
           "ORDER BY sa.answeredAt DESC")
    List<StudentAnswer> findByStudent_IdWithFilters(
        @Param("studentId") Long studentId,
        @Param("examId") Long examId,
        @Param("sessionId") String sessionId
    );
    
    /**
     * Xóa tất cả câu trả lời của học sinh trong một session (soft delete)
     */
    @Modifying
    @Transactional
    @Query("UPDATE StudentAnswer sa SET sa.isDeleted = true WHERE sa.student.id = :studentId " +
           "AND sa.sessionId = :sessionId")
    void deleteByStudentIdAndSessionId(@Param("studentId") Long studentId, @Param("sessionId") String sessionId);
}


package fpt.edugen_be.service;

import fpt.edugen_be.dto.request.StudentAnswerRequest;
import fpt.edugen_be.dto.response.StudentAnswerResponse;

import java.util.List;

public interface StudentAnswerService {
    
    /**
     * Lưu hoặc cập nhật câu trả lời của học sinh
     * Nếu đã có câu trả lời cho question + session, thì update
     * Nếu chưa có, thì tạo mới
     */
    StudentAnswerResponse saveAnswer(StudentAnswerRequest request, Long studentId);
    
    /**
     * Lấy câu trả lời của học sinh cho một câu hỏi trong một session
     */
    StudentAnswerResponse getAnswer(Long studentId, Long questionId, String sessionId);
    
    /**
     * Lấy câu trả lời của học sinh cho một exam question trong một attempt
     */
    StudentAnswerResponse getAnswerByExamQuestion(Long studentId, Long examQuestionId, Long attemptId);
    
    /**
     * Lấy tất cả câu trả lời của học sinh trong một session
     */
    List<StudentAnswerResponse> getAnswersBySession(Long studentId, String sessionId);
    
    /**
     * Lấy tất cả câu trả lời của học sinh cho một đề thi
     */
    List<StudentAnswerResponse> getAnswersByExam(Long studentId, Long examId);
    
    /**
     * Lấy tất cả câu trả lời của học sinh cho một attempt
     */
    List<StudentAnswerResponse> getAnswersByAttempt(Long studentId, Long attemptId);
    
    /**
     * Lấy tất cả câu trả lời của một attempt (dành cho ADMIN/TEACHER để chấm điểm)
     * @param attemptId ID của attempt
     * @return Danh sách câu trả lời
     */
    List<StudentAnswerResponse> getAnswersByAttemptId(Long attemptId);
    
    /**
     * Lấy tất cả câu trả lời của học sinh (có thể filter)
     */
    List<StudentAnswerResponse> getAnswers(Long studentId, Long examId, String sessionId);
    
    /**
     * Xóa câu trả lời
     */
    void deleteAnswer(Long answerId, Long studentId);
    
    /**
     * Xóa tất cả câu trả lời trong một session
     */
    void deleteAnswersBySession(Long studentId, String sessionId);
    
    /**
     * Cập nhật điểm cho câu trả lời (chỉ dành cho giáo viên/admin chấm điểm)
     */
    StudentAnswerResponse updateAnswerPoints(Long answerId, Double pointsEarned);
}


package fpt.edugen_be.service;

import fpt.edugen_be.base.PageResponse;
import fpt.edugen_be.dto.request.question.CreationQuestionRequest;
import fpt.edugen_be.dto.request.question.UpdationQuestionRequest;
import fpt.edugen_be.dto.response.LevelResponse;
import fpt.edugen_be.dto.response.QuestionResponse;
import org.springframework.data.domain.Pageable;
import java.util.List;

public interface QuestionService {
    QuestionResponse getQuestionById(Long id);
    List<LevelResponse> getLevelList(); // Trả về LevelResponse từ database thay vì enum
    PageResponse<QuestionResponse> searchQuestions(String keyword,
                                                   Long gradeId,
                                                   Long topicId,
                                                   Long lessonId,
                                                   Long levelId,
                                                   String questionType,
                                                   Pageable pageable);
    boolean addQuestion(CreationQuestionRequest request);
    boolean updateQuestion(Long id, UpdationQuestionRequest request);
    boolean deleteQuestion(Long id);
    boolean restoreQuestion(Long id);
    long getTotalQuestions();
}

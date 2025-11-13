package fpt.edugen_be.service;

import fpt.edugen_be.base.PageResponse;
import fpt.edugen_be.dto.request.question.CreationQuestionRequest;
import fpt.edugen_be.dto.request.question.UpdationQuestionRequest;
import fpt.edugen_be.dto.response.LevelResponse;
import fpt.edugen_be.dto.response.QuestionResponse;
import org.springframework.data.domain.Pageable;
import java.util.List;
import java.util.UUID;

public interface QuestionService {
    QuestionResponse getQuestionById(UUID id);
    List<LevelResponse> getLevelList(); // Trả về LevelResponse từ database thay vì enum
    PageResponse<QuestionResponse> searchQuestions(String keyword, Pageable pageable);
    boolean addQuestion(CreationQuestionRequest request);
    boolean updateQuestion(UUID id, UpdationQuestionRequest request);
    boolean deleteQuestion(UUID id);
    boolean restoreQuestion(UUID id);
    
    long getTotalQuestions();
}

package fpt.edugen_be.repository;

import fpt.edugen_be.entity.ExamQuestion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ExamQuestionRepository extends JpaRepository<ExamQuestion, Long> {
    List<ExamQuestion> findByExamId(Long examId);
    List<ExamQuestion> findByExamIdAndIsDeletedFalse(Long examId);
    long countByExamId(Long examId);
    long countByExamIdAndIsDeletedFalse(Long examId);
    boolean existsByExamIdAndQuestion_QuestionIdAndIsDeletedFalse(Long examId, Long questionId);
    long countByRequirementIdAndIsDeletedFalse(Long requirementId);
    List<ExamQuestion> findByRequirementIdAndIsDeletedFalse(Long requirementId);
}


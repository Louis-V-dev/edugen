package fpt.edugen_be.repository;

import fpt.edugen_be.entity.QuestionOption;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface QuestionOptionRepository extends JpaRepository<QuestionOption, UUID> {
    List<QuestionOption> findByQuestionQuestionId(UUID questionId);
    List<QuestionOption> findByOptionOptionId(UUID optionId);
    void deleteByQuestionQuestionId(UUID questionId);
    void deleteByOptionOptionId(UUID optionId);
    void deleteByQuestionQuestionIdAndOptionOptionId(UUID questionId, UUID optionId);
    boolean existsByQuestionQuestionIdAndOptionOptionId(UUID questionId, UUID optionId);
}


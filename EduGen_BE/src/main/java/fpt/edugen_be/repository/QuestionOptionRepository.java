package fpt.edugen_be.repository;

import fpt.edugen_be.entity.QuestionOption;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
@Repository
public interface QuestionOptionRepository extends JpaRepository<QuestionOption, Long> {
    List<QuestionOption> findByQuestionQuestionId(Long questionId);
    List<QuestionOption> findByOptionOptionId(Long optionId);
    void deleteByQuestionQuestionId(Long questionId);
    void deleteByOptionOptionId(Long optionId);
    void deleteByQuestionQuestionIdAndOptionOptionId(Long questionId, Long optionId);
    boolean existsByQuestionQuestionIdAndOptionOptionId(Long questionId, Long optionId);
}


package fpt.edugen_be.repository;

import fpt.edugen_be.entity.QuestionEntity;
import fpt.edugen_be.enums.QuestionTypeEnums;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface QuestionRepository extends JpaRepository<QuestionEntity, Long>, JpaSpecificationExecutor<QuestionEntity> {
    QuestionEntity findByQuestionIdAndIsDeletedFalse(Long questionId);
    QuestionEntity findByQuestionIdAndIsDeletedTrue(Long questionId);
    Page<QuestionEntity> findBySearchContainingIgnoreCaseAndIsDeletedFalse(String keyword, Pageable pageable);

    List<QuestionEntity> findByLesson_IdAndLevel_IdAndIsDeletedFalse(Long lessonId, Long levelId);

    List<QuestionEntity> findByLesson_Topic_IdAndLevel_IdAndIsDeletedFalse(Long topicId, Long levelId);

    List<QuestionEntity> findByLesson_Topic_IdAndLevel_IdAndQuestionTypeAndIsDeletedFalse(
            Long topicId,
            Long levelId,
            QuestionTypeEnums questionType);
}

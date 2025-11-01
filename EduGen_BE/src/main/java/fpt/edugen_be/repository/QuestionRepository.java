package fpt.edugen_be.repository;

import fpt.edugen_be.entity.QuestionEntity;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface QuestionRepository extends JpaRepository<QuestionEntity, UUID> {
    QuestionEntity findByQuestionIdAndIsDeletedFalse(UUID questionId);
    QuestionEntity findByQuestionIdAndIsDeletedTrue(UUID questionId);
    Page<QuestionEntity> findBySearchContainingIgnoreCaseAndIsDeletedFalse(String keyword, Pageable pageable);
}

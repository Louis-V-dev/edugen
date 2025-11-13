package fpt.edugen_be.repository;

import fpt.edugen_be.entity.ExamRequirement;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ExamRequirementRepository extends JpaRepository<ExamRequirement, Long> {
    List<ExamRequirement> findByExamIdAndIsDeletedFalse(Long examId);
    Optional<ExamRequirement> findByIdAndIsDeletedFalse(Long id);
}


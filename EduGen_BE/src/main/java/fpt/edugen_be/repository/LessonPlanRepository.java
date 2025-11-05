package fpt.edugen_be.repository;

import fpt.edugen_be.entity.LessonPlan;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface LessonPlanRepository extends JpaRepository<LessonPlan, Long>, JpaSpecificationExecutor<LessonPlan> {
    
    /**
     * Find lesson plan by ID that is not deleted.
     * Useful for avoiding the need to filter in service layer.
     */
    Optional<LessonPlan> findByIdAndIsDeletedFalse(Long id);
    
    /**
     * Find all lesson plans by grade ID that are not deleted.
     */
    List<LessonPlan> findByGrade_GradeIdAndIsDeletedFalse(Long gradeId);
    
    /**
     * Find all lesson plans by lesson ID that are not deleted.
     */
    List<LessonPlan> findByLesson_IdAndIsDeletedFalse(Long lessonId);
    
    /**
     * Check if lesson plan exists by ID and is not deleted.
     */
    boolean existsByIdAndIsDeletedFalse(Long id);
}

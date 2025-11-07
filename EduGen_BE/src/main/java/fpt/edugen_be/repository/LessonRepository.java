package fpt.edugen_be.repository;

import fpt.edugen_be.entity.Lesson;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface LessonRepository extends JpaRepository<Lesson, Long> {
    List<Lesson> findByIsDeletedFalseAndGrade_GradeIdOrderByLessonOrder(Long gradeId);
    
    List<Lesson> findByIsDeletedFalseAndCurriculumSemester_IdOrderByLessonOrder(Long curriculumSemesterId);
    
    java.util.Optional<Lesson> findByIdAndIsDeletedFalse(Long id);
    
    List<Lesson> findByIsDeletedFalse();
}

package fpt.edugen_be.repository;

import fpt.edugen_be.entity.Classroom;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ClassroomRepository extends JpaRepository<Classroom, Long> {

    @EntityGraph(attributePaths = {"grade", "teacher"})
    List<Classroom> findByTeacher_IdAndIsDeletedFalse(Long teacherId);

    @EntityGraph(attributePaths = {"grade", "teacher"})
    List<Classroom> findAllByIsDeletedFalse();

    Optional<Classroom> findByIdAndIsDeletedFalse(Long id);

    List<Classroom> findByIsDeletedFalseAndIsActiveTrueAndNameContainingIgnoreCase(String keyword);
    
    Optional<Classroom> findByNameAndIsDeletedFalse(String name);
    
    List<Classroom> findByGrade_GradeIdAndIsDeletedFalseAndIsActiveTrue(Long gradeId);
}


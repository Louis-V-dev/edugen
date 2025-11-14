package fpt.edugen_be.repository;

import fpt.edugen_be.entity.Exam;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ExamRepository extends JpaRepository<Exam, Long> {
    List<Exam> findByMatrixId(Long matrixId);

    @EntityGraph(attributePaths = {"matrix", "classroom"})
    List<Exam> findByIsDeletedFalseAndIsActiveTrueAndClassroom_IdIn(List<Long> classroomIds);
}


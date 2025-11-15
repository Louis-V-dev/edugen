package fpt.edugen_be.repository;

import fpt.edugen_be.entity.Exam;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ExamRepository extends JpaRepository<Exam, Long> {
    List<Exam> findByMatrixId(Long matrixId);

    @EntityGraph(attributePaths = {"matrix", "classroom"})
    List<Exam> findByIsDeletedFalseAndIsActiveTrueAndClassroom_IdIn(List<Long> classroomIds);

    /**
     * Lấy exams từ cả exam.classroom (deprecated) và exam.classrooms (ManyToMany)
     * Query này JOIN với bảng exam_classroom để lấy exams được map với classrooms
     * Sử dụng JOIN FETCH để đảm bảo classrooms được load và filter đúng
     */
    @Query("SELECT DISTINCT e FROM Exam e " +
           "LEFT JOIN FETCH e.classrooms c " +
           "LEFT JOIN FETCH e.matrix m " +
           "LEFT JOIN FETCH e.classroom cl " +
           "WHERE e.isDeleted = false AND e.isActive = true " +
           "AND (e.classroom.id IN :classroomIds OR c.id IN :classroomIds)")
    List<Exam> findByClassroomsIncludingManyToMany(@Param("classroomIds") List<Long> classroomIds);
}


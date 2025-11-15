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
     * Lấy exam IDs từ bảng exam_classroom (ManyToMany) và exam.classroom (deprecated)
     * Query này JOIN trực tiếp với bảng exam_classroom để lấy exam IDs
     * Note: Không filter theo is_active vì students cần thấy cả exams chưa active (draft)
     */
    @Query(value = "SELECT DISTINCT e.exam_id FROM exam e " +
           "LEFT JOIN exam_classroom ec ON e.exam_id = ec.exam_id " +
           "WHERE e.is_deleted = false " +
           "AND (e.classroom_id IN :classroomIds OR ec.classroom_id IN :classroomIds)", 
           nativeQuery = true)
    List<Long> findExamIdsByClassroomsIncludingManyToMany(@Param("classroomIds") List<Long> classroomIds);
    
    /**
     * Load full exam entities với relationships sau khi đã có exam IDs
     * Sử dụng EntityGraph để load matrix, classroom, và classrooms
     * Note: Không filter theo is_active vì students cần thấy cả exams chưa active (draft)
     */
    @EntityGraph(attributePaths = {"matrix", "classroom", "classrooms"})
    List<Exam> findByIdInAndIsDeletedFalse(List<Long> examIds);
}


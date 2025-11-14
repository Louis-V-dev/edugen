package fpt.edugen_be.repository;

import fpt.edugen_be.entity.ClassEnrollment;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ClassEnrollmentRepository extends JpaRepository<ClassEnrollment, Long> {

    Optional<ClassEnrollment> findByClassroom_IdAndStudent_Id(Long classroomId, Long studentId);

    @EntityGraph(attributePaths = {"classroom"})
    List<ClassEnrollment> findByStudent_IdAndIsDeletedFalse(Long studentId);

    List<ClassEnrollment> findByClassroom_IdAndIsDeletedFalse(Long classroomId);

    long countByClassroom_IdAndIsDeletedFalse(Long classroomId);
}


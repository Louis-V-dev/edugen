package fpt.edugen_be.repository;

import fpt.edugen_be.entity.ClassEnrollment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ClassEnrollmentRepository extends JpaRepository<ClassEnrollment, UUID> {

    Optional<ClassEnrollment> findByClassroom_IdAndStudent_Id(UUID classroomId, UUID studentId);

    List<ClassEnrollment> findByStudent_IdAndIsDeletedFalse(UUID studentId);

    List<ClassEnrollment> findByClassroom_IdAndIsDeletedFalse(UUID classroomId);

    long countByClassroom_IdAndIsDeletedFalse(UUID classroomId);
}


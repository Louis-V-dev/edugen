package fpt.edugen_be.repository;

import fpt.edugen_be.entity.Classroom;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ClassroomRepository extends JpaRepository<Classroom, UUID> {

    List<Classroom> findByTeacher_IdAndIsDeletedFalse(UUID teacherId);

    Optional<Classroom> findByIdAndIsDeletedFalse(UUID id);

    List<Classroom> findByIsDeletedFalseAndIsActiveTrueAndNameContainingIgnoreCase(String keyword);
}


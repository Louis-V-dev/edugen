package fpt.edugen_be.repository;

import fpt.edugen_be.entity.CurriculumSemester;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CurriculumSemesterRepository extends JpaRepository<CurriculumSemester, Long> {
    List<CurriculumSemester> findByCurriculumIdAndIsDeletedFalse(Long curriculumId);
    
    Optional<CurriculumSemester> findByIdAndIsDeletedFalse(Long id);
    
    Optional<CurriculumSemester> findByCurriculumIdAndSemesterNumberAndIsDeletedFalse(Long curriculumId, Integer semesterNumber);
}


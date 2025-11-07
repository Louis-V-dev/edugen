package fpt.edugen_be.repository;

import fpt.edugen_be.entity.Curriculum;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CurriculumRepository extends JpaRepository<Curriculum, Long> {
    List<Curriculum> findByIsDeletedFalse();
    
    Optional<Curriculum> findByIdAndIsDeletedFalse(Long id);
    
    List<Curriculum> findByGradeGradeIdAndIsDeletedFalse(Long gradeId);
    
    Curriculum findByCurriculumNameAndGradeGradeIdAndIsDeletedFalse(String curriculumName, Long gradeId);
    
    Curriculum findByCurriculumCodeAndIsDeletedFalse(String curriculumCode);
    
    List<Curriculum> findByGradeGradeId(Long gradeId);
}



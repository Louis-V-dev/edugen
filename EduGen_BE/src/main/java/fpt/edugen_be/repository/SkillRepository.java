package fpt.edugen_be.repository;

import fpt.edugen_be.entity.Skill;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SkillRepository extends JpaRepository<Skill, Long> {
    
    List<Skill> findByIsDeletedFalse();
    
    Optional<Skill> findByIdAndIsDeletedFalse(Long id);
    
    Skill findByNameAndIsDeletedFalse(String name);
    
    List<Skill> findByIsDeletedFalseOrderByDisplayOrder();
}



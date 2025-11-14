package fpt.edugen_be.repository;

import fpt.edugen_be.entity.Passage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PassageRepository extends JpaRepository<Passage, Long> {

    Optional<Passage> findByIdAndIsDeletedFalse(Long id);

    List<Passage> findByIsDeletedFalse();

    List<Passage> findByIsDeletedFalseAndSkill_Id(Long skillId);
}


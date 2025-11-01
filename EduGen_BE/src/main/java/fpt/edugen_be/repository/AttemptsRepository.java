package fpt.edugen_be.repository;

import fpt.edugen_be.entity.Attempts;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface AttemptsRepository extends JpaRepository<Attempts, Long> {
    List<Attempts> findByUserId(UUID userId);
    List<Attempts> findByExamId(Long examId);
}


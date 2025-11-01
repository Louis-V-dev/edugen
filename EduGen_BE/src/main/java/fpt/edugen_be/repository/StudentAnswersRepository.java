package fpt.edugen_be.repository;

import fpt.edugen_be.entity.StudentAnswers;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface StudentAnswersRepository extends JpaRepository<StudentAnswers, Long> {
    List<StudentAnswers> findByAttemptId(Long attemptId);
    List<StudentAnswers> findByExamQuestionId(Long examQuestionId);
}


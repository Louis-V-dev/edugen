package fpt.edugen_be.repository;

import fpt.edugen_be.entity.Topic;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TopicRepository extends JpaRepository<Topic, Long> {
    
    List<Topic> findByIsDeletedFalseAndGrade_GradeIdOrderByTopicOrder(Long gradeId);
    
    List<Topic> findByIsDeletedFalseAndCurriculumSemester_IdOrderByTopicOrder(Long curriculumSemesterId);
    
    Optional<Topic> findByIdAndIsDeletedFalse(Long id);
}


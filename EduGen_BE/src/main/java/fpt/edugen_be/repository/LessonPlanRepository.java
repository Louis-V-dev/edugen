package fpt.edugen_be.repository;

import fpt.edugen_be.entity.LessonPlan;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

@Repository
public interface LessonPlanRepository extends JpaRepository<LessonPlan, Long>, JpaSpecificationExecutor<LessonPlan> {
}

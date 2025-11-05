package fpt.edugen_be.repository.specification;

import fpt.edugen_be.entity.Grade;
import fpt.edugen_be.entity.LessonPlan;
import fpt.edugen_be.enums.LessonPlanStatus;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.JoinType;
import org.springframework.data.jpa.domain.Specification;

public final class LessonPlanSpecification {

    private LessonPlanSpecification() {
    }

    public static Specification<LessonPlan> notDeleted() {
        return (root, query, cb) -> cb.isFalse(root.get("isDeleted"));
    }

    public static Specification<LessonPlan> hasGradeId(Long gradeId) {
        return (root, query, cb) -> {
            Join<LessonPlan, Grade> gradeJoin = root.join("grade", JoinType.LEFT);
            return cb.equal(gradeJoin.get("gradeId"), gradeId);
        };
    }

    public static Specification<LessonPlan> hasGradeNameLike(String grade) {
        return (root, query, cb) -> {
            Join<LessonPlan, Grade> gradeJoin = root.join("grade", JoinType.LEFT);
            return cb.like(cb.lower(gradeJoin.get("gradeName")), "%" + grade.toLowerCase() + "%");
        };
    }

    public static Specification<LessonPlan> hasStatus(LessonPlanStatus status) {
        return (root, query, cb) -> cb.equal(root.get("status"), status);
    }
}

package fpt.edugen_be.repository.specification;

import fpt.edugen_be.entity.Grade;
import fpt.edugen_be.entity.Matrix;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.JoinType;
import org.springframework.data.jpa.domain.Specification;

public final class MatrixSpecification {

    private MatrixSpecification() {}

    public static Specification<Matrix> notDeleted() {
        return (root, query, cb) -> cb.isFalse(root.get("isDeleted"));
    }

    public static Specification<Matrix> hasGradeId(Long gradeId) {
        return (root, query, cb) -> {
            Join<Matrix, Grade> gradeJoin = root.join("grade", JoinType.LEFT);
            return cb.equal(gradeJoin.get("gradeId"), gradeId);
        };
    }

    public static Specification<Matrix> nameLike(String keyword) {
        return (root, query, cb) -> cb.like(cb.lower(root.get("name")), "%" + keyword.toLowerCase() + "%");
    }

    public static Specification<Matrix> hasGradeNameLike(String gradeName) {
        return (root, query, cb) -> {
            Join<Matrix, Grade> gradeJoin = root.join("grade", JoinType.LEFT);
            return cb.like(cb.lower(gradeJoin.get("gradeName")), "%" + gradeName.toLowerCase() + "%");
        };
    }
}


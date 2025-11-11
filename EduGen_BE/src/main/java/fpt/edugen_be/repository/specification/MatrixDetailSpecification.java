package fpt.edugen_be.repository.specification;

import fpt.edugen_be.entity.MatrixDetail;
import fpt.edugen_be.entity.Matrix;
import fpt.edugen_be.entity.Topic;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.JoinType;
import org.springframework.data.jpa.domain.Specification;

public final class MatrixDetailSpecification {

    private MatrixDetailSpecification() {}

    public static Specification<MatrixDetail> notDeleted() {
        return (root, query, cb) -> cb.isFalse(root.get("isDeleted"));
    }

    public static Specification<MatrixDetail> hasMatrixId(Long matrixId) {
        return (root, query, cb) -> {
            Join<MatrixDetail, Matrix> matrixJoin = root.join("matrix", JoinType.LEFT);
            return cb.equal(matrixJoin.get("id"), matrixId);
        };
    }

    public static Specification<MatrixDetail> hasTopicId(Long topicId) {
        return (root, query, cb) -> {
            Join<MatrixDetail, Topic> topicJoin = root.join("topic", JoinType.LEFT);
            return cb.equal(topicJoin.get("id"), topicId);
        };
    }

    public static Specification<MatrixDetail> keywordLike(String keyword) {
        return (root, query, cb) -> {
            String likePattern = "%" + keyword.toLowerCase() + "%";
            Join<MatrixDetail, Topic> topicJoin = root.join("topic", JoinType.LEFT);
            return cb.or(
                    cb.like(cb.lower(topicJoin.get("topicName")), likePattern),
                    cb.like(cb.lower(root.get("quantity").as(String.class)), likePattern)
            );
        };
    }
}


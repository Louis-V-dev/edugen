package fpt.edugen_be.specification;

import fpt.edugen_be.entity.Grade;
import fpt.edugen_be.entity.Lesson;
import fpt.edugen_be.entity.Level;
import fpt.edugen_be.entity.QuestionEntity;
import fpt.edugen_be.entity.Topic;
import fpt.edugen_be.enums.QuestionTypeEnums;
import fpt.edugen_be.enums.QuestionStatus;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.JoinType;
import org.springframework.data.jpa.domain.Specification;

public final class QuestionSpecification {

    private QuestionSpecification() {
        throw new IllegalStateException("Utility class");
    }

    public static Specification<QuestionEntity> notDeleted() {
        return (root, query, cb) -> {
            if (query != null) {
                query.distinct(true);
            }
            return cb.isFalse(root.get("isDeleted"));
        };
    }

    public static Specification<QuestionEntity> hasKeyword(String keyword) {
        if (keyword == null || keyword.isBlank()) {
            return null;
        }
        String normalizedKeyword = "%" + keyword.trim().toLowerCase() + "%";
        return (root, query, cb) -> cb.like(cb.lower(root.get("questionText")), normalizedKeyword);
    }

    public static Specification<QuestionEntity> hasGradeId(Long gradeId) {
        if (gradeId == null) {
            return null;
        }
        return (root, query, cb) -> {
            Join<QuestionEntity, Grade> gradeJoin = root.join("grade", JoinType.LEFT);
            return cb.equal(gradeJoin.get("gradeId"), gradeId);
        };
    }

    public static Specification<QuestionEntity> hasLessonId(Long lessonId) {
        if (lessonId == null) {
            return null;
        }
        return (root, query, cb) -> {
            Join<QuestionEntity, Lesson> lessonJoin = root.join("lesson", JoinType.LEFT);
            return cb.equal(lessonJoin.get("id"), lessonId);
        };
    }

    public static Specification<QuestionEntity> hasTopicId(Long topicId) {
        if (topicId == null) {
            return null;
        }
        return (root, query, cb) -> {
            Join<QuestionEntity, Lesson> lessonJoin = root.join("lesson", JoinType.LEFT);
            Join<Lesson, Topic> topicJoin = lessonJoin.join("topic", JoinType.LEFT);
            return cb.equal(topicJoin.get("id"), topicId);
        };
    }

    public static Specification<QuestionEntity> hasLevelId(Long levelId) {
        if (levelId == null) {
            return null;
        }
        return (root, query, cb) -> {
            Join<QuestionEntity, Level> levelJoin = root.join("level", JoinType.INNER);
            return cb.equal(levelJoin.get("id"), levelId);
        };
    }

    public static Specification<QuestionEntity> hasQuestionType(QuestionTypeEnums questionType) {
        if (questionType == null) {
            return null;
        }
        return (root, query, cb) -> cb.equal(root.get("questionType"), questionType);
    }

    public static Specification<QuestionEntity> hasStatus(QuestionStatus status) {
        if (status == null) {
            return null;
        }
        return (root, query, cb) -> cb.equal(root.get("status"), status);
    }
}


package fpt.edugen_be.entity;

import fpt.edugen_be.base.BaseEntity;
import fpt.edugen_be.enums.QuestionTypeEnums;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.SuperBuilder;

import java.util.ArrayList;
import java.util.List;
@Entity
@Table(name = "exam_requirement")
@Getter
@Setter
@SuperBuilder
@AllArgsConstructor
@NoArgsConstructor
public class ExamRequirement extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "exam_requirement_id")
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "exam_id", nullable = false)
    private Exam exam;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "matrix_detail_id", nullable = false)
    private MatrixDetail matrixDetail;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "topic_id")
    private Topic topic;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "level_id")
    private Level level;

    @Enumerated(EnumType.STRING)
    @Column(name = "question_type")
    private QuestionTypeEnums questionType;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "skill_id")
    private Skill skill;

    @Column(name = "required_quantity", nullable = false)
    private Integer requiredQuantity;

    @Column(name = "current_quantity", nullable = false)
    @Builder.Default
    private Integer currentQuantity = 0;

    @Column(name = "is_fulfilled", nullable = false)
    @Builder.Default
    private boolean fulfilled = false;

    @OneToMany(mappedBy = "requirement", fetch = FetchType.LAZY, cascade = CascadeType.ALL)
    @Builder.Default
    private List<ExamQuestion> examQuestions = new ArrayList<>();

    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(
            name = "exam_requirement_lesson",
            joinColumns = @JoinColumn(name = "exam_requirement_id"),
            inverseJoinColumns = @JoinColumn(name = "lesson_id")
    )
    @Builder.Default
    private List<Lesson> lessons = new ArrayList<>();
}


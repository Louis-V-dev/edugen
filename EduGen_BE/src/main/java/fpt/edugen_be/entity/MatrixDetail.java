package fpt.edugen_be.entity;

import fpt.edugen_be.base.BaseEntity;
import fpt.edugen_be.enums.AssessmentType;
import fpt.edugen_be.enums.QuestionTypeEnums;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.SuperBuilder;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "matrix_detail")
@Getter
@Setter
@SuperBuilder
@AllArgsConstructor
@NoArgsConstructor
public class MatrixDetail extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "matrix_detail_id")
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "matrix_id", nullable = false)
    private Matrix matrix;

    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(
            name = "matrix_detail_topic",
            joinColumns = @JoinColumn(name = "matrix_detail_id"),
            inverseJoinColumns = @JoinColumn(name = "topic_id")
    )
    @Builder.Default
    private List<Topic> topics = new ArrayList<>();

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "level_id", nullable = false)
    private Level level;

    @Enumerated(EnumType.STRING)
    @Column(name = "question_type")
    private QuestionTypeEnums questionType;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "skill_id")
    private Skill skill;
    @Column(name = "quantity", nullable = false)
    private Integer quantity;

    @Column(name = "note", length = 255)
    private String note;

    @Enumerated(EnumType.STRING)
    @Column(name = "assessment_type", length = 20)
    private AssessmentType assessmentType; // optional override, if a detail is specific to a type
}

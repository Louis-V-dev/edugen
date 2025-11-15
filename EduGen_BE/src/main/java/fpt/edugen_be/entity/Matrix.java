package fpt.edugen_be.entity;

import fpt.edugen_be.base.BaseEntity;
import fpt.edugen_be.enums.AssessmentType;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.SuperBuilder;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "matrix")
@Getter
@Setter
@SuperBuilder
@AllArgsConstructor
@NoArgsConstructor
public class Matrix extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "matrix_id")
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "grade_id", nullable = false)
    private Grade grade;

    @Column(name = "name", nullable = false, length = 255)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(name = "assessment_type", length = 20)
    private AssessmentType assessmentType; // FIFTEEN_MIN, PERIOD, MIDTERM, FINAL

    @Column(name = "total_questions")
    private Integer totalQuestions;

    @Embedded
    private MatrixPercentage percentage;

    @OneToMany(mappedBy = "matrix", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @Builder.Default
    private List<MatrixDetail> details = new ArrayList<>();

    @OneToMany(mappedBy = "matrix", fetch = FetchType.LAZY)
    @Builder.Default
    private List<Exam> exams = new ArrayList<>();

    @Column(name = "created_by_id")
    private Long createdById;
}

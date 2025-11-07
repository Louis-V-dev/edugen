package fpt.edugen_be.entity;

import fpt.edugen_be.base.BaseEntity;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.SuperBuilder;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "lesson")
@Getter
@Setter
@SuperBuilder
@AllArgsConstructor
@NoArgsConstructor
public class Lesson extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "lesson_id")
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "grade_id", nullable = false)
    private Grade grade;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "curriculum_semester_id", nullable = false)
    private CurriculumSemester curriculumSemester;

    @Column(name = "lesson_name", nullable = false, length = 255)
    private String lessonName;

    @Column(name = "lesson_order")
    private Integer lessonOrder;

    @Column(name = "periods_allocated")
    private Integer periodsAllocated;

    @Column(name = "description", length = 1000)
    private String description;

    @OneToMany(mappedBy = "lesson", fetch = FetchType.LAZY)
    @Builder.Default
    private List<MatrixDetail> matrixDetails = new ArrayList<>();
}

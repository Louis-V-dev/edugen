package fpt.edugen_be.entity;

import fpt.edugen_be.base.BaseEntity;
import fpt.edugen_be.enums.CurriculumStatus;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.SuperBuilder;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "curriculum")
@Getter
@Setter
@SuperBuilder
@AllArgsConstructor
@NoArgsConstructor
public class Curriculum extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "curriculum_id")
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "grade_id", nullable = false)
    private Grade grade;

    @Column(name = "curriculum_name", nullable = false, length = 255)
    private String curriculumName;

    @Column(name = "curriculum_code", length = 100, unique = true)
    private String curriculumCode;

    @Column(name = "academic_year", length = 50)
    private String academicYear; // "2024-2025"

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    @Builder.Default
    private CurriculumStatus status = CurriculumStatus.DRAFT;

    @Column(name = "created_by_id")
    private UUID createdById;

    @OneToMany(mappedBy = "curriculum", fetch = FetchType.LAZY, cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<CurriculumSemester> semesters = new ArrayList<>();
}

package fpt.edugen_be.entity;

import fpt.edugen_be.base.BaseEntity;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.SuperBuilder;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "grade")
@Getter
@Setter
@SuperBuilder
@AllArgsConstructor
@NoArgsConstructor
public class Grade extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "grade_id")
    private Long gradeId;

    @Column(name = "grade_name", nullable = false, length = 255)
    private String gradeName;

    @Column(name = "grade_level", nullable = false)
    private Integer gradeLevel;

    @Column(name = "curriculum_type", length = 100)
    private String curriculumType;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @Column(name = "status", length = 20)
    private String status;

    @OneToMany(mappedBy = "grade", fetch = FetchType.LAZY)
    @Builder.Default
    private List<Lesson> lessons = new ArrayList<>();

    @OneToMany(mappedBy = "grade", fetch = FetchType.LAZY)
    @Builder.Default
    private List<Matrix> matrices = new ArrayList<>();
}

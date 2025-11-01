package fpt.edugen_be.entity;

import fpt.edugen_be.base.BaseEntity;
import fpt.edugen_be.enums.AssessmentType;
import fpt.edugen_be.enums.LessonPlanStatus;
import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OrderColumn;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder.Default;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.experimental.SuperBuilder;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "lesson_plan")
@Getter
@Setter
@SuperBuilder
@AllArgsConstructor
@NoArgsConstructor
public class LessonPlan extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "lesson_plan_id")
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "grade_id")
    private Grade grade;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "lesson_id")
    private Lesson lesson;

    @Column(name = "title", nullable = false, length = 255)
    private String title;

    @Column(name = "subject", nullable = false, length = 100)
    @Default
    private String subject = "Ngữ văn";

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    private LessonPlanStatus status;

    @Column(name = "duration_minutes")
    private Integer duration;

    @Column(name = "students_count")
    private Integer students;

    @ElementCollection
    @CollectionTable(name = "lesson_plan_objective", joinColumns = @JoinColumn(name = "lesson_plan_id"))
    @Column(name = "objective", length = 500)
    @Default
    private List<String> objectives = new ArrayList<>();

    @ElementCollection
    @CollectionTable(name = "lesson_plan_material", joinColumns = @JoinColumn(name = "lesson_plan_id"))
    @Column(name = "material", length = 500)
    @Default
    private List<String> materials = new ArrayList<>();

    @ElementCollection
    @CollectionTable(name = "lesson_plan_activity", joinColumns = @JoinColumn(name = "lesson_plan_id"))
    @OrderColumn(name = "activity_order")
    @Default
    private List<LessonPlanActivity> activities = new ArrayList<>();

    @Enumerated(EnumType.STRING)
    @Column(name = "assessment_type", length = 20)
    private AssessmentType assessmentType;

    @ElementCollection
    @CollectionTable(name = "lesson_plan_assessment_question", joinColumns = @JoinColumn(name = "lesson_plan_id"))
    @Column(name = "question", length = 1000)
    @Default
    private List<String> assessmentQuestions = new ArrayList<>();

    @ElementCollection
    @CollectionTable(name = "lesson_plan_assessment_criteria", joinColumns = @JoinColumn(name = "lesson_plan_id"))
    @Column(name = "criteria", length = 1000)
    @Default
    private List<String> assessmentCriteria = new ArrayList<>();

    @Column(name = "assessment_points")
    private Integer assessmentPoints;

    @Column(name = "created_by_id")
    private UUID createdById;
}


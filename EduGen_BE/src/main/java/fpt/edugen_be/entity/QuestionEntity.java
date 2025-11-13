package fpt.edugen_be.entity;

import fpt.edugen_be.base.BaseEntity;
import fpt.edugen_be.enums.QuestionTypeEnums;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.FieldDefaults;
import java.util.ArrayList;
import java.util.List;

@Data
@Entity
@Table(name = "Questions")
@AllArgsConstructor
@NoArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
@EqualsAndHashCode(callSuper = false)
@Builder
public class QuestionEntity extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "question_id")
    Long questionId;

    @Enumerated(EnumType.STRING)
    @Column(name = "question_type")
    QuestionTypeEnums questionType;

    @Column(name = "question_text", columnDefinition = "TEXT")
    String questionText;

    @Column(name = "explaination_text", columnDefinition = "TEXT")
    String explanationText;

    @Column(name = "img_url")
    String imgUrl;

    @Column(name = "search")
    String search;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "level_id", nullable = false)
    Level level;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "grade_id")
    Grade grade;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "lesson_id")
    Lesson lesson;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "creator_id")
    Account creator;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_id")
    QuestionCategory category;

    // Quan hệ n-n với Option thông qua QuestionOption join table
    @OneToMany(mappedBy = "question", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @Builder.Default
    List<QuestionOption> questionOptions = new ArrayList<>();

    // Helper method để lấy danh sách Option từ QuestionOption
    @Transient
    public List<OptionEntity> getOptions() {
        return questionOptions.stream()
                .map(QuestionOption::getOption)
                .toList();
    }
}

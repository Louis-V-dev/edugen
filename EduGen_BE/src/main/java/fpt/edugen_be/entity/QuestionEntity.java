package fpt.edugen_be.entity;

import fpt.edugen_be.base.BaseEntity;
import fpt.edugen_be.enums.QuestionTypeEnums;
import fpt.edugen_be.enums.QuestionStatus;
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

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "skill_id")
    Skill skill; // Kỹ năng của câu hỏi (bắt buộc)

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "passage_id")
    Passage passage; // Bài đọc mà câu hỏi thuộc về (nếu có)

    @Enumerated(EnumType.STRING)
    @Column(name = "status", length = 20)
    @Builder.Default
    QuestionStatus status = QuestionStatus.APPROVED; // Mặc định là đã duyệt (câu hỏi thủ công)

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

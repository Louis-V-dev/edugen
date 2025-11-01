package fpt.edugen_be.entity;

import fpt.edugen_be.base.BaseEntity;
import fpt.edugen_be.enums.QuestionTypeEnums;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.FieldDefaults;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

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
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "question_id")
    UUID questionId;

    @Enumerated(EnumType.STRING)
    @Column(name = "question_type")
    QuestionTypeEnums questionType;

    @Column(name = "question_text")
    String questionText;

    @Column(name = "explaination_text")
    String explanationText;

    @Column(name = "img_url")
    String imgUrl;

    @Column(name = "search")
    String search;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "level_id", nullable = false)
    Level level;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "creator_id")
    Account creator;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_id")
    QuestionCategoryEntity category;

    @Column(name = "points")
    BigDecimal points; // Điểm số mặc định của câu hỏi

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

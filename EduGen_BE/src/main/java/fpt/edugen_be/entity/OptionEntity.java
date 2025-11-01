package fpt.edugen_be.entity;

import fpt.edugen_be.base.BaseEntity;
import fpt.edugen_be.enums.QuestionTypeEnums;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.FieldDefaults;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Data
@Entity
@Table(name = "Options")
@AllArgsConstructor
@NoArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
@EqualsAndHashCode(callSuper = false)
@Builder
public class OptionEntity extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "option_id")
    UUID optionId;

    @Column(name = "option_text")
    String optionText;

    @Column(name = "explanation_option")
    String explanationOption;

    @Column(name = "is_correct")
    @Builder.Default
    Boolean isCorrect = false;

    @Column(name = "order_index")
    Integer orderIndex;

    // Quan hệ n-n với Question thông qua QuestionOption join table
    @OneToMany(mappedBy = "option", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @Builder.Default
    List<QuestionOption> questionOptions = new ArrayList<>();

    // Helper method để lấy danh sách Question từ QuestionOption
    @Transient
    public List<QuestionEntity> getQuestions() {
        return questionOptions.stream()
                .map(QuestionOption::getQuestion)
                .toList();
    }
}

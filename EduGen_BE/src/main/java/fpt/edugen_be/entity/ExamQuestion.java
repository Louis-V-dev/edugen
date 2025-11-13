package fpt.edugen_be.entity;

import fpt.edugen_be.base.BaseEntity;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.SuperBuilder;

@Entity
@Table(name = "exam_question")
@Getter
@Setter
@SuperBuilder
@AllArgsConstructor
@NoArgsConstructor
public class ExamQuestion extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "exam_question_id")
    private Long id; // ID duy nhất của câu hỏi trong đề thi

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "exam_id", nullable = false)
    private Exam exam; // Đề thi mà câu hỏi này thuộc về

    @Column(name = "question_text", nullable = false, length = 2000)
    private String questionText; // Nội dung câu hỏi (ví dụ: "Đâu là thủ đô của Việt Nam?")

    @Column(name = "display_order")
    private Integer displayOrder; // Thứ tự hiển thị câu hỏi trong đề thi (1, 2, 3...)

    @Column(name = "points")
    private Integer points; // Số điểm của câu hỏi này

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "question_id")
    private QuestionEntity question; // Câu hỏi nguồn từ ngân hàng (nếu có)

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "exam_requirement_id")
    private ExamRequirement requirement;
}


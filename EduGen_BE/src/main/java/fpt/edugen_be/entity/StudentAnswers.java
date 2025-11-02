package fpt.edugen_be.entity;

import fpt.edugen_be.base.BaseEntity;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.SuperBuilder;

@Entity
@Table(name = "student_answers")
@Getter
@Setter
@SuperBuilder
@AllArgsConstructor
@NoArgsConstructor
public class StudentAnswers extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "student_answer_id")
    private Long id; // ID duy nhất của câu trả lời

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "attempt_id", nullable = false)
    private Attempts attempt; // Lần làm bài mà câu trả lời này thuộc về

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "exam_question_id", nullable = false)
    private ExamQuestion examQuestion; // Câu hỏi mà học sinh đang trả lời

    @Column(name = "answer_text", length = 2000)
    private String answerText; // Nội dung câu trả lời của học sinh

    @Column(name = "is_correct")
    private Boolean isCorrect; // Đánh dấu câu trả lời đúng (true) hay sai (false)

    @Column(name = "points_earned")
    private Double pointsEarned; // Số điểm học sinh đạt được cho câu hỏi này (ví dụ: 8.0/10)
}


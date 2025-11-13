package fpt.edugen_be.entity;

import fpt.edugen_be.base.BaseEntity;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.SuperBuilder;

import java.util.ArrayList;
import java.util.List;

/**
 * Entity để lưu trữ câu trả lời của học sinh khi làm bài
 * Lưu ngay khi học sinh chọn đáp án (auto-save)
 * Hỗ trợ cả question từ question bank và question từ exam
 */
@Entity
@Table(name = "student_answer")
@Getter
@Setter
@SuperBuilder
@AllArgsConstructor
@NoArgsConstructor
public class StudentAnswer extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "student_answer_id")
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id", nullable = false)
    private Account student; // Học sinh làm bài

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "question_id")
    private QuestionEntity question; // Câu hỏi từ question bank (optional - nếu dùng question bank)

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "exam_question_id")
    private ExamQuestion examQuestion; // Câu hỏi từ đề thi (optional - nếu dùng exam question)

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "exam_id")
    private Exam exam; // Đề thi (optional - nếu làm bài thi)

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "attempt_id")
    private Attempts attempt; // Lần làm bài (optional - nếu đã bắt đầu attempt)

    @Column(name = "session_id", length = 100)
    private String sessionId; // Session ID để track một lần làm bài (optional - nếu có attemptId thì không cần)

    // Lưu các option IDs mà học sinh đã chọn (cho multiple choice)
    @ElementCollection
    @CollectionTable(
        name = "student_answer_options",
        joinColumns = @JoinColumn(name = "student_answer_id")
    )
    @Column(name = "option_id")
    @Builder.Default
    private List<Long> selectedOptionIds = new ArrayList<>();

    @Column(name = "answer_text", columnDefinition = "TEXT")
    private String answerText; // Nội dung câu trả lời (cho essay questions)

    @Column(name = "is_draft", nullable = false)
    @Builder.Default
    private Boolean isDraft = true; // Đánh dấu là draft (chưa submit) hay đã submit

    @Column(name = "answered_at")
    private java.time.LocalDateTime answeredAt; // Thời điểm học sinh chọn đáp án

    @Column(name = "is_correct")
    private Boolean isCorrect; // Đánh dấu câu trả lời đúng (tính sau khi submit)

    @Column(name = "points_earned")
    private Double pointsEarned; // Số điểm học sinh đạt được (tính sau khi submit)
}


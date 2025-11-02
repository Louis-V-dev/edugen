package fpt.edugen_be.entity;

import fpt.edugen_be.base.BaseEntity;
import fpt.edugen_be.enums.AttemptStatus;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.SuperBuilder;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "attempts")
@Getter
@Setter
@SuperBuilder
@AllArgsConstructor
@NoArgsConstructor
public class Attempts extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "attempt_id")
    private Long id; // ID duy nhất của lần làm bài

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private Account user; // Học sinh làm bài thi

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "exam_id", nullable = false)
    private Exam exam; // Đề thi được làm

    @Column(name = "started_at")
    private LocalDateTime startedAt; // Thời điểm bắt đầu làm bài

    @Column(name = "completed_at")
    private LocalDateTime completedAt; // Thời điểm nộp bài (hoàn thành)

    @Column(name = "score")
    private Double score; // Điểm số đạt được (ví dụ: 85.5/100)

    @Enumerated(EnumType.STRING)
    @Column(name = "status", length = 50)
    private AttemptStatus status; // Trạng thái làm bài: PENDING, IN_PROGRESS, COMPLETED, CANCELLED

    @OneToMany(mappedBy = "attempt", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @Builder.Default
    private List<StudentAnswers> studentAnswers = new ArrayList<>(); // Danh sách câu trả lời của học sinh cho lần làm bài này
}


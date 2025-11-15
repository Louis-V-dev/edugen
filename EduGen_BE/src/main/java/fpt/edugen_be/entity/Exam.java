package fpt.edugen_be.entity;

import fpt.edugen_be.base.BaseEntity;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.SuperBuilder;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "exam")
@Getter
@Setter
@SuperBuilder
@AllArgsConstructor
@NoArgsConstructor
public class Exam extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "exam_id")
    private Long id; // ID duy nhất của đề thi

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "matrix_id", nullable = false)
    private Matrix matrix; // Ma trận đề thi mà đề thi này thuộc về

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "grade_id")
    private Grade grade; // Khối (6,7,8,...) dùng để lọc/phát hành theo khối, có thể suy ra từ Matrix

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "curriculum_semester_id")
    private CurriculumSemester curriculumSemester; // Học kỳ trong giáo trình liên quan

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "lesson_id")
    private Lesson lesson; // Bài học liên quan (phạm vi nội dung)

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "lesson_plan_id")
    private LessonPlan lessonPlan; // Giáo án liên quan (nếu đề bám theo giáo án cụ thể)

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "classroom_id")
    private Classroom classroom; // Lớp học áp dụng đề thi (deprecated - use classrooms instead)

    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(
            name = "exam_classroom",
            joinColumns = @JoinColumn(name = "exam_id"),
            inverseJoinColumns = @JoinColumn(name = "classroom_id")
    )
    @Builder.Default
    private List<Classroom> classrooms = new ArrayList<>(); // Danh sách lớp học áp dụng đề thi

    @Column(name = "name", nullable = false, length = 255)
    private String name; // Tên đề thi (ví dụ: "Đề thi giữa kỳ I - Ngữ Văn 10")

    @Column(name = "description", length = 1000)
    private String description; // Mô tả chi tiết về đề thi

    @Column(name = "duration_minutes")
    private Integer durationMinutes; // Thời gian làm bài (đơn vị: phút)

    @Column(name = "total_points")
    private Integer totalPoints; // Tổng điểm của đề thi

    @Column(name = "access_password", length = 128)
    private String password; // Mật khẩu truy cập đề thi (nếu có)

    @Column(name = "start_time")
    private LocalDateTime startTime; // Thời gian bắt đầu mở đề

    @Column(name = "end_time")
    private LocalDateTime endTime; // Thời gian kết thúc hoặc đóng đề

    @Column(name = "is_always_open")
    private Boolean alwaysOpen; // Đề thi mở xuyên suốt hay theo khung giờ

    @Column(name = "shuffle_questions")
    private Boolean shuffleQuestions; // Có xáo trộn thứ tự câu hỏi hay không

    @Column(name = "shuffle_answers")
    private Boolean shuffleAnswers; // Có xáo trộn đáp án hay không

    @Column(name = "allow_review_answers")
    private Boolean allowReviewAnswers; // Cho phép xem lại đáp án sau khi nộp

    @Column(name = "allow_instant_result")
    private Boolean allowInstantResult; // Cho phép xem điểm ngay sau khi nộp

    @Column(name = "show_score_during_exam")
    private Boolean showScoreDuringExam; // Hiển thị điểm trong quá trình làm bài

    @OneToMany(mappedBy = "exam", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @Builder.Default
    private List<ExamQuestion> examQuestions = new ArrayList<>(); // Danh sách các câu hỏi trong đề thi

    @OneToMany(mappedBy = "exam", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @Builder.Default
    private List<ExamRequirement> requirements = new ArrayList<>(); // Các yêu cầu câu hỏi dựa trên ma trận

    @OneToMany(mappedBy = "exam", fetch = FetchType.LAZY)
    @Builder.Default
    private List<Attempts> attempts = new ArrayList<>(); // Danh sách các lần làm bài của đề thi này
}


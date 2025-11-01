package fpt.edugen_be.entity;

import fpt.edugen_be.base.BaseEntity;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.SuperBuilder;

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

    @Column(name = "name", nullable = false, length = 255)
    private String name; // Tên đề thi (ví dụ: "Đề thi giữa kỳ I - Ngữ Văn 10")

    @Column(name = "description", length = 1000)
    private String description; // Mô tả chi tiết về đề thi

    @Column(name = "duration_minutes")
    private Integer durationMinutes; // Thời gian làm bài (đơn vị: phút)

    @Column(name = "total_points")
    private Integer totalPoints; // Tổng điểm của đề thi

    @OneToMany(mappedBy = "exam", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @Builder.Default
    private List<ExamQuestion> examQuestions = new ArrayList<>(); // Danh sách các câu hỏi trong đề thi

    @OneToMany(mappedBy = "exam", fetch = FetchType.LAZY)
    @Builder.Default
    private List<Attempts> attempts = new ArrayList<>(); // Danh sách các lần làm bài của đề thi này
}


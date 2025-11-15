    package fpt.edugen_be.dto.response;

    import lombok.*;

    import java.time.LocalDateTime;
    import java.util.List;

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public class MatrixResponse {
        private Long id;
        private Long gradeId;
        private String gradeName;
        private String name;
        private String assessmentType;
        private String assessmentTypeLabel;
        private Integer totalQuestions;
        private MatrixPercentageResponse percentage;
        private List<MatrixDetailResponse> details;
        private Boolean isDeleted;
        private Boolean isActive;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;
        private String createdBy;
        private String updatedBy;
    }



package fpt.edugen_be.dto.response;

import lombok.*;

import java.util.List;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MatrixDetailResponse {
    private Long id;
    private Long matrixId;
    private String matrixName;
    private List<TopicInfo> topics; // Thay đổi từ topicId/topicName sang danh sách topics
    private Long levelId;
    private String levelName;
    private Long questionTypeId;
    private String questionType;
    private String questionTypeName;
    private Long skillId;
    private String skillName;
    private Integer quantity;

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TopicInfo {
        private Long topicId;
        private String topicName;
        private List<LessonInfo> lessons;
    }

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class LessonInfo {
        private Long lessonId;
        private String lessonName;
        private Integer lessonOrder;
    }
}

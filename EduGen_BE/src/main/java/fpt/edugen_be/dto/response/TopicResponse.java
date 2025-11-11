package fpt.edugen_be.dto.response;

import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TopicResponse {
    private Long id;
    private Long gradeId;
    private String gradeName;
    private Long curriculumSemesterId;
    private Integer semesterNumber;
    private String semesterName;
    private String topicName;
    private Integer topicOrder;
    private String description;
    private Integer totalLessons;
}


package fpt.edugen_be.dto.response;

import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LessonResponse {
    private Long id;
    private Long gradeId;
    private String gradeName;
    private Long curriculumSemesterId;
    private Integer semesterNumber;
    private String semesterName;
    private Long topicId;
    private String topicName;
    private String lessonName;
    private Integer lessonOrder;
    private Integer periodsAllocated;
}

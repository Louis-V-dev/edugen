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
    private Long curriculumSemesterId;
    private Integer semesterNumber;
    private String semesterName;
    private String lessonName;
    private Integer lessonOrder;
    private Integer periodsAllocated;
    private String description;
}

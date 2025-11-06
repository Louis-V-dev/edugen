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
    private Long curriculumId;
    private String curriculumName;
    private String name;
    private Integer lessonNo;
}

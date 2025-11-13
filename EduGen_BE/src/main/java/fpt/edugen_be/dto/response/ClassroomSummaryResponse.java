package fpt.edugen_be.dto.response;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class ClassroomSummaryResponse {

    private Long id;
    private String name;
    private String teacherName;
    private Long gradeId;
    private String gradeName;
    private Integer maxStudents;
    private Integer studentsCount;
}


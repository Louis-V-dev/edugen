package fpt.edugen_be.dto.response;

import lombok.Builder;
import lombok.Getter;

import java.util.UUID;

@Getter
@Builder
public class ClassroomSummaryResponse {

    private UUID id;
    private String name;
    private String teacherName;
    private Long gradeId;
    private String gradeName;
    private Integer maxStudents;
    private Integer studentsCount;
}


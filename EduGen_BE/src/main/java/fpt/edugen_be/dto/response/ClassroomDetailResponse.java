package fpt.edugen_be.dto.response;

import lombok.Builder;
import lombok.Getter;

import java.util.List;
import java.util.UUID;

@Getter
@Builder
public class ClassroomDetailResponse {

    private UUID id;
    private String name;
    private UUID teacherId;
    private String teacherUsername;
    private Long gradeId;
    private String gradeName;
    private Integer maxStudents;
    private Integer studentsCount;
    private List<ClassEnrollmentResponse> enrollments;
}


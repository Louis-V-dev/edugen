package fpt.edugen_be.dto.response;

import lombok.Builder;
import lombok.Getter;

import java.util.List;

@Getter
@Builder
public class ClassroomDetailResponse {

    private Long id;
    private String name;
    private Long teacherId;
    private String teacherUsername;
    private Long gradeId;
    private String gradeName;
    private Integer maxStudents;
    private Integer studentsCount;
    private List<ClassEnrollmentResponse> enrollments;
}


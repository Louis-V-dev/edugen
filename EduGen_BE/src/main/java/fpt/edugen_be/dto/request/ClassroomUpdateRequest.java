package fpt.edugen_be.dto.request;

import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
@AllArgsConstructor
public class ClassroomUpdateRequest {

    @Size(max = 150, message = "Tên lớp học không được vượt quá 150 ký tự")
    private String name;

    private String password;

    private Long gradeId;

    private Integer maxStudents;
}


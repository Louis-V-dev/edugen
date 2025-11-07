package fpt.edugen_be.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
@AllArgsConstructor
public class LessonRequest {
    
    @NotNull(message = "ID khối lớp không được để trống")
    private Long gradeId;
    
    @NotNull(message = "ID học kỳ của giáo trình không được để trống")
    private Long curriculumSemesterId;
    
    @NotBlank(message = "Tên bài học không được để trống")
    @Size(max = 255, message = "Tên bài học không được vượt quá 255 ký tự")
    private String lessonName;
    
    private Integer lessonOrder;
    
    private Integer periodsAllocated;
    
    @Size(max = 1000, message = "Mô tả không được vượt quá 1000 ký tự")
    private String description;
}



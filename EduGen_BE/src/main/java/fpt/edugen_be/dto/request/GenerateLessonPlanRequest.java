package fpt.edugen_be.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class GenerateLessonPlanRequest {
    @NotNull(message = "Khối lớp không được để trống")
    private Long gradeId;
    
    @NotNull(message = "Bài học không được để trống")
    private Long lessonId;
    
    @Min(value = 1, message = "Thời lượng phải lớn hơn 0")
    private Integer duration; // Thời lượng giáo án (phút)
    
    @Min(value = 1, message = "Số lượng học sinh phải lớn hơn 0")
    private Integer students; // Số lượng học sinh
    
    private String subject; // Môn học (mặc định: "Ngữ văn" nếu không có)
}


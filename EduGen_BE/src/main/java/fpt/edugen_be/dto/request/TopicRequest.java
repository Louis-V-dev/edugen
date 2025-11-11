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
public class TopicRequest {
    
    @NotNull(message = "ID khối lớp không được để trống")
    private Long gradeId;
    
    @NotNull(message = "ID học kỳ của giáo trình không được để trống")
    private Long curriculumSemesterId;
    
    @NotBlank(message = "Tên chủ đề không được để trống")
    @Size(max = 255, message = "Tên chủ đề không được vượt quá 255 ký tự")
    private String topicName;
    
    private Integer topicOrder;
    
    private String description;
}


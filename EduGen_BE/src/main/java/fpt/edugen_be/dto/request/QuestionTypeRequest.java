package fpt.edugen_be.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class QuestionTypeRequest {
    
    @NotBlank(message = "Tên loại câu hỏi không được để trống")
    @Size(max = 50, message = "Tên loại câu hỏi không được vượt quá 50 ký tự")
    private String name; // MULTIPLE_CHOICE, ESSAY
    
    @NotBlank(message = "Tên hiển thị không được để trống")
    @Size(max = 100, message = "Tên hiển thị không được vượt quá 100 ký tự")
    private String displayName; // Trắc nghiệm, Tự luận
    
    @Size(max = 500, message = "Mô tả không được vượt quá 500 ký tự")
    private String description;
    
    private Integer displayOrder;
}


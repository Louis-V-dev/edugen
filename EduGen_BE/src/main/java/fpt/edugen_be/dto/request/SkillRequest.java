package fpt.edugen_be.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
@AllArgsConstructor
public class SkillRequest {
    
    @NotBlank(message = "Tên kĩ năng không được để trống")
    @Size(max = 100, message = "Tên kĩ năng không được vượt quá 100 ký tự")
    private String name; // READING, WRITING, LISTENING, SPEAKING
    
    @NotBlank(message = "Tên hiển thị không được để trống")
    @Size(max = 100, message = "Tên hiển thị không được vượt quá 100 ký tự")
    private String displayName; // Đọc, Viết, Nghe, Nói
    
    private Integer displayOrder;
}



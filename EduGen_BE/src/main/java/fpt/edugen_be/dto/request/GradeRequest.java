package fpt.edugen_be.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
@AllArgsConstructor
public class GradeRequest {
    
    @NotBlank(message = "Tên khối lớp không được để trống")
    @Size(max = 255, message = "Tên khối lớp không được vượt quá 255 ký tự")
    private String name;
    
    private Integer displayOrder;
}



package fpt.edugen_be.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
@AllArgsConstructor
public class LevelRequest {
    
    @NotBlank(message = "Tên mức độ không được để trống")
    @Size(max = 100, message = "Tên mức độ không được vượt quá 100 ký tự")
    private String name;
}



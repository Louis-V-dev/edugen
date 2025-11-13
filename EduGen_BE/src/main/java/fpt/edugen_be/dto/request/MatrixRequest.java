package fpt.edugen_be.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class MatrixRequest {
    
    @NotNull(message = "ID khối lớp không được để trống")
    private Long gradeId;
    
    @NotBlank(message = "Tên ma trận không được để trống")
    @Size(max = 255, message = "Tên ma trận không được vượt quá 255 ký tự")
    private String name;

    @NotBlank(message = "Loại bài kiểm tra không được để trống")
    private String assessmentType;
    
    @Min(value = 1, message = "Tổng số câu hỏi phải lớn hơn 0")
    private Integer totalQuestions;
    
    @Valid
    private MatrixPercentageRequest percentage;
}



package fpt.edugen_be.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
@AllArgsConstructor
public class MatrixDetailRequest {
    
    @NotNull(message = "ID ma trận không được để trống")
    private Long matrixId;
    
    @NotNull(message = "ID bài học không được để trống")
    private Long lessonId;
    
    @NotNull(message = "ID mức độ không được để trống")
    private Long levelId;
    
    @NotNull(message = "Số lượng không được để trống")
    @Min(value = 0, message = "Số lượng phải lớn hơn hoặc bằng 0")
    private Integer quantity;
}



package fpt.edugen_be.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class MatrixDetailRequest {
    
    @NotNull(message = "ID ma trận không được để trống")
    private Long matrixId;
    
    @NotEmpty(message = "Danh sách chủ đề không được để trống")
    private List<Long> topicIds; // Thay đổi từ topicId sang topicIds (danh sách)

    @NotNull(message = "ID mức độ không được để trống")
    private Long levelId;

    private Long questionTypeId;

    private Long skillId;

    @NotNull(message = "Số lượng không được để trống")
    @Min(value = 0, message = "Số lượng phải lớn hơn hoặc bằng 0")
    private Integer quantity;
}



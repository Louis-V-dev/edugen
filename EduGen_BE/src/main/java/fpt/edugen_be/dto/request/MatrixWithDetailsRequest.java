package fpt.edugen_be.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;

/**
 * Request để tạo ma trận kèm theo các chi tiết (matrix details) trong một lần
 * Dùng để tạo ma trận 2 chiều như trong hình mẫu
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class MatrixWithDetailsRequest {

    @NotNull(message = "ID khối lớp không được để trống")
    private Long gradeId;

    @NotBlank(message = "Tên ma trận không được để trống")
    @Size(max = 255, message = "Tên ma trận không được vượt quá 255 ký tự")
    private String name;

    @Min(value = 1, message = "Tổng số câu hỏi phải lớn hơn 0")
    private Integer totalQuestions;

    @Valid
    private MatrixPercentageRequest percentage;

    /**
     * Danh sách các chi tiết ma trận (các ô trong bảng ma trận)
     * Mỗi ô đại diện cho một combination của: topics + level + questionType + quantity
     */
    @NotEmpty(message = "Danh sách chi tiết ma trận không được để trống")
    @Valid
    private List<MatrixDetailItemRequest> details;

    /**
     * Class con để đại diện cho một ô trong ma trận
     */
    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class MatrixDetailItemRequest {

        @NotEmpty(message = "Danh sách chủ đề không được để trống")
        private List<Long> topicIds;

        @NotNull(message = "ID mức độ không được để trống")
        private Long levelId;

        private Long questionTypeId;

        private Long skillId;

        @NotNull(message = "Số lượng không được để trống")
        @Min(value = 0, message = "Số lượng phải lớn hơn hoặc bằng 0")
        private Integer quantity;
    }
}


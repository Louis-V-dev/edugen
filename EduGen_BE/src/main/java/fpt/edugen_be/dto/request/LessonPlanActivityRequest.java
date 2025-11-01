package fpt.edugen_be.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
@AllArgsConstructor
public class LessonPlanActivityRequest {

    private String uid;

    @NotBlank(message = "Tiêu đề hoạt động không được để trống")
    @Size(max = 255, message = "Tiêu đề hoạt động không được vượt quá 255 ký tự")
    private String title;

    @Size(max = 2000, message = "Mô tả hoạt động không được vượt quá 2000 ký tự")
    private String description;

    @Min(value = 0, message = "Thời lượng hoạt động phải là số không âm")
    private Integer duration;

    @NotBlank(message = "Loại hoạt động không được để trống")
    private String type;

    @NotNull(message = "Thứ tự hoạt động không được để trống")
    private Integer order;
}

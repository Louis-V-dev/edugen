package fpt.edugen_be.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
@AllArgsConstructor
public class AttemptsRequest {
    
    @NotNull(message = "ID người dùng không được để trống")
    private Long userId;
    
    @NotNull(message = "ID đề thi không được để trống")
    private Long examId;
    
    private String status;
}


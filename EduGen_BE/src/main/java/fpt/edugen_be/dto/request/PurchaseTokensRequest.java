package fpt.edugen_be.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PurchaseTokensRequest {
    
    @NotNull(message = "Số token không được để trống")
    @Min(value = 1, message = "Số token phải lớn hơn 0")
    private Integer tokens;

    private String description;
}


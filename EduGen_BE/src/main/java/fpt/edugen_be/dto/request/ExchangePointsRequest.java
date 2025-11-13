package fpt.edugen_be.dto.request;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ExchangePointsRequest {
    
    @NotNull(message = "Số điểm không được để trống")
    @Positive(message = "Số điểm phải lớn hơn 0")
    private BigDecimal points;
}








package fpt.edugen_be.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreatePaymentRequest {
    
    @NotNull(message = "Số token không được để trống")
    @Min(value = 1, message = "Số token phải lớn hơn 0")
    private Integer tokens;
    
    @NotNull(message = "Số tiền không được để trống")
    @Min(value = 1000, message = "Số tiền tối thiểu là 1,000 VNĐ")
    private BigDecimal amount;
    
    private String orderCode; // Optional: nếu không có sẽ tự generate
    
    private String orderInfo; // Thông tin đơn hàng
    
    private String ipAddress; // IP của người dùng
    
    private String description; // Mô tả
}



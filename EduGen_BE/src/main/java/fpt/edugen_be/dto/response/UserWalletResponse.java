package fpt.edugen_be.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserWalletResponse {
    private Long walletId;
    private Long userId;
    private String username;
    private BigDecimal points;
    private Integer aiTokens;
}








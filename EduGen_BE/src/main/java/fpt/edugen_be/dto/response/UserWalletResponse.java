package fpt.edugen_be.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserWalletResponse {
    private Long walletId;
    private UUID userId;
    private String username;
    private BigDecimal points;
    private Integer aiTokens;
}








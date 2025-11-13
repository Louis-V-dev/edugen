package fpt.edugen_be.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WalletTransactionResponse {
    private Long transactionId;
    private UUID userId;
    private String transactionType;
    private BigDecimal pointsChange;
    private Integer tokensChange;
    private String description;
    private LocalDateTime createdAt;
}








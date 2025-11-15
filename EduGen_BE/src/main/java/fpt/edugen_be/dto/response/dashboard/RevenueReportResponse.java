package fpt.edugen_be.dto.response.dashboard;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RevenueReportResponse {
    private LocalDate startDate;
    private LocalDate endDate;
    private BigDecimal totalRevenue;
    private BigDecimal totalPointsEarned;
    private BigDecimal totalPointsExchanged;
    private Integer totalTokensUsed;
    private Long totalTransactions;
    private List<RevenueItem> items;
    private List<RevenueByType> revenueByType;
    private List<RevenueByDate> revenueByDate;

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RevenueItem {
        private Long transactionId;
        private String userName;
        private String userEmail;
        private String transactionType;
        private BigDecimal pointsChange;
        private Integer tokensChange;
        private String description;
        private LocalDate transactionDate;
    }

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RevenueByType {
        private String transactionType;
        private Long count;
        private BigDecimal totalPoints;
        private Integer totalTokens;
    }

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RevenueByDate {
        private LocalDate date;
        private Long count;
        private BigDecimal totalPoints;
        private Integer totalTokens;
    }
}


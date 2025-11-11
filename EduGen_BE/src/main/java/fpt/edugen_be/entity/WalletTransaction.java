package fpt.edugen_be.entity;

import fpt.edugen_be.base.BaseEntity;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.SuperBuilder;

import java.math.BigDecimal;

@Entity
@Table(name = "wallet_transaction")
@Getter
@Setter
@SuperBuilder
@AllArgsConstructor
@NoArgsConstructor
public class WalletTransaction extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "transaction_id")
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private Account user;

    @Column(name = "transaction_type", nullable = false, length = 50)
    private String transactionType; // EARN_POINTS, EXCHANGE_POINTS, USE_TOKEN

    @Column(name = "points_change", nullable = false, precision = 10, scale = 2)
    @Builder.Default
    private BigDecimal pointsChange = BigDecimal.ZERO;

    @Column(name = "tokens_change", nullable = false)
    @Builder.Default
    private Integer tokensChange = 0;

    @Column(name = "description", length = 500)
    private String description;
}


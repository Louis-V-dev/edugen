package fpt.edugen_be.entity;

import fpt.edugen_be.base.BaseEntity;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.SuperBuilder;

import java.math.BigDecimal;

@Entity
@Table(name = "user_wallet")
@Getter
@Setter
@SuperBuilder
@AllArgsConstructor
@NoArgsConstructor
public class UserWallet extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "wallet_id")
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private Account user;

    @Column(name = "points", nullable = false, precision = 10, scale = 2)
    @Builder.Default
    private BigDecimal points = BigDecimal.ZERO;

    @Column(name = "ai_tokens", nullable = false)
    @Builder.Default
    private Integer aiTokens = 0;
}


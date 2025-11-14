package fpt.edugen_be.entity;

import fpt.edugen_be.base.BaseEntity;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.SuperBuilder;

import java.math.BigDecimal;

@Entity
@Table(name = "payment_order")
@Getter
@Setter
@SuperBuilder
@AllArgsConstructor
@NoArgsConstructor
public class PaymentOrder extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "order_id")
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private Account user;

    @Column(name = "order_code", nullable = false, unique = true, length = 50)
    private String orderCode; // Mã đơn hàng duy nhất

    @Column(name = "tokens", nullable = false)
    private Integer tokens; // Số token muốn mua

    @Column(name = "amount", nullable = false, precision = 10, scale = 2)
    private BigDecimal amount; // Số tiền thanh toán (VNĐ)

    @Column(name = "vnpay_transaction_id", length = 100)
    private String vnpayTransactionId; // Transaction ID từ VNPay

    @Column(name = "payment_status", nullable = false, length = 20)
    @Builder.Default
    private String paymentStatus = "PENDING"; // PENDING, SUCCESS, FAILED, CANCELLED

    @Column(name = "vnpay_response_code", length = 10)
    private String vnpayResponseCode; // Response code từ VNPay

    @Column(name = "description", length = 500)
    private String description; // Mô tả đơn hàng
}



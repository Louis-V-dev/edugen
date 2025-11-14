package fpt.edugen_be.serviceimpl;

import fpt.edugen_be.dto.request.CreatePaymentRequest;
import fpt.edugen_be.dto.response.PaymentUrlResponse;
import fpt.edugen_be.entity.Account;
import fpt.edugen_be.entity.PaymentOrder;
import fpt.edugen_be.exception.ResourceNotFoundException;
import fpt.edugen_be.repository.AccountRepository;
import fpt.edugen_be.repository.PaymentOrderRepository;
import fpt.edugen_be.service.PaymentOrderService;
import fpt.edugen_be.service.VNPayService;
import fpt.edugen_be.service.WalletService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Random;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class PaymentOrderServiceImpl implements PaymentOrderService {

    private final PaymentOrderRepository paymentOrderRepository;
    private final AccountRepository accountRepository;
    private final VNPayService vnPayService;
    private final WalletService walletService;

    @Override
    public PaymentUrlResponse createPaymentOrder(Long userId, CreatePaymentRequest request) {
        Account user = accountRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User không tồn tại"));

        String orderCode = request.getOrderCode();
        if (orderCode == null || orderCode.isEmpty()) {
            orderCode = "EDUGEN" + System.currentTimeMillis() + new Random().nextInt(1000);
        }

        PaymentOrder paymentOrder = PaymentOrder.builder()
                .user(user)
                .orderCode(orderCode)
                .tokens(request.getTokens())
                .amount(request.getAmount())
                .paymentStatus("PENDING")
                .description(request.getDescription() != null 
                    ? request.getDescription() 
                    : String.format("Mua %d token AI", request.getTokens()))
                .build();

        paymentOrderRepository.save(paymentOrder);

        CreatePaymentRequest vnpayRequest = CreatePaymentRequest.builder()
                .tokens(request.getTokens())
                .amount(request.getAmount())
                .orderCode(orderCode)
                .orderInfo(String.format("Mua %d token AI - EduGen", request.getTokens()))
                .ipAddress(request.getIpAddress())
                .description(request.getDescription())
                .build();

        PaymentUrlResponse paymentUrlResponse = vnPayService.createPaymentUrl(vnpayRequest);

        log.info("Created payment order: {} for user: {}", orderCode, userId);
        return paymentUrlResponse;
    }

    @Override
    @Transactional
    public PaymentOrder processPaymentCallback(String orderCode, String vnpResponseCode, 
                                               String vnpTransactionId, String vnpAmount) {
        PaymentOrder paymentOrder = paymentOrderRepository
                .findByOrderCodeAndIsDeletedFalse(orderCode)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đơn hàng: " + orderCode));

        paymentOrder.setVnpayTransactionId(vnpTransactionId);
        paymentOrder.setVnpayResponseCode(vnpResponseCode);

        if ("00".equals(vnpResponseCode)) {
            paymentOrder.setPaymentStatus("SUCCESS");
            walletService.purchaseTokens(
                    paymentOrder.getUser().getId(),
                    paymentOrder.getTokens(),
                    paymentOrder.getDescription()
            );
            log.info("Payment successful for order: {}, tokens added: {}", orderCode, paymentOrder.getTokens());
        } else {
            paymentOrder.setPaymentStatus("FAILED");
            log.warn("Payment failed for order: {}, response code: {}", orderCode, vnpResponseCode);
        }

        return paymentOrderRepository.save(paymentOrder);
    }

    @Override
    public PaymentOrder findByOrderCode(String orderCode) {
        return paymentOrderRepository
                .findByOrderCodeAndIsDeletedFalse(orderCode)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đơn hàng: " + orderCode));
    }
}


package fpt.edugen_be.service;

import fpt.edugen_be.dto.request.CreatePaymentRequest;
import fpt.edugen_be.dto.response.PaymentUrlResponse;
import fpt.edugen_be.entity.PaymentOrder;

public interface PaymentOrderService {
    PaymentUrlResponse createPaymentOrder(Long userId, CreatePaymentRequest request);
    PaymentOrder processPaymentCallback(String orderCode, String vnpResponseCode, String vnpTransactionId, String vnpAmount);
    PaymentOrder findByOrderCode(String orderCode);
}



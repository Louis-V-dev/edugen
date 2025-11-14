package fpt.edugen_be.service;

import fpt.edugen_be.dto.request.CreatePaymentRequest;
import fpt.edugen_be.dto.response.PaymentUrlResponse;

import java.util.Map;

public interface VNPayService {
    PaymentUrlResponse createPaymentUrl(CreatePaymentRequest request);
    boolean verifyPayment(Map<String, String> params, String vnpSecureHash);
    String hashAllFields(Map<String, String> fields);
}

